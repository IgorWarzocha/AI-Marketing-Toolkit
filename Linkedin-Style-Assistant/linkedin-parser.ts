/**
 * LinkedIn Feed Parser - Extract clean post content from LinkedIn feeds
 * Filters out reposts and UI fluff, keeping only original user content
 */

import type { Post, Metadata, Link, ParserOptions } from './types';

export class LinkedInParser {
  private readonly username?: string;
  private readonly includeReposts: boolean;
  private readonly fluffPatterns: RegExp[];

  constructor(options: ParserOptions) {
    this.username = options.username;
    this.includeReposts = options.includeReposts;
    
    this.fluffPatterns = [
      /.*profile photo.*/i,
      /.*reposted this.*/i,
      /View.*graphic link.*/i,
      /.*•.*•.*/i,
      /.*Former Chief.*/i,
      /.*Delivering Strategic.*/i,
      /.*\d+[hd].*\d+ hours ago.*/i,
      /.*\d+[hd].*\d+ days ago.*/i,
      /.*Visible to anyone.*/i,
      /^Follow$/i,
      /^Like$/i,
      /^Comment$/i,
      /^Repost$/i,
      /^Send$/i,
      /Feed post number.*/i,
      /Photo of.*/i,
      /likeinsightfulcelebrate/i,
      /likecelebrateinsightful/i,
      /likeinsightfullove/i,
      /^funny$/i,
      /^love$/i,
      /\d+ impressions/i,
      /View analytics/i,
      /\d+ comments/i,
      /\d+ reposts/i,
      /You and \d+ others/i,
      /Activate to view larger image.*/i,
      /No alternative text.*/i,
      /…more/i,
      /^Play$/i,
      /^\w+\.\w+$/, // Domain names (only if standalone)
      /^\w+@\w+/, // Partial emails/usernames
      /^\d+\s+followers.*/, // Follower counts
      /^.*\d+\s+others.*/, // "You and X others"
      /^\d+\s+followers\d+\s+followers.*/, // Duplicate follower counts
      /graphical user interface, text, application, email/i, // Image alt text
    ];
  }

  private isRepost(lines: string[]): boolean {
    const text = lines.slice(0, 10).join(' ');
    return /.*reposted this.*/i.test(text);
  }

  private isOriginalPost(lines: string[]): boolean {
    const text = lines.slice(0, 30).join(' ');
    
    if (!this.username) {
      return !this.isRepost(lines);
    }

    const hasViewPattern = text.includes(`View ${this.username}'s`);
    const hasVerifiedPattern = text.includes('• YouVerified • You');

    const isUserPost = hasViewPattern || hasVerifiedPattern;
    return isUserPost && !this.isRepost(lines);
  }

  private cleanLine(line: string): string | null {
    const trimmed = line.trim();
    if (!trimmed) return null;

    for (const pattern of this.fluffPatterns) {
      if (pattern.test(trimmed)) return null;
    }

    // Preserve hashtags but clean them up for analysis
    const cleaned = trimmed.replace(/hashtag#/g, '#');
    
    // Clean up extra whitespace
    const final = cleaned.replace(/\s+/g, ' ').trim();
    
    return final || null;
  }

  private extractMetadata(lines: string[]): Metadata {
    const text = lines.join(' ');
    const metadata: Metadata = {
      timestamp: undefined,
      engagement: {},
      author: undefined,
      hashtags: [],
      mentions: []
    };

    // Extract timestamp
    const timeMatch = text.match(/(\d+[hd]).*?(\d+ hours? ago|\d+ days? ago)/);
    if (timeMatch) {
      metadata.timestamp = timeMatch[0];
    }

    // Extract engagement metrics
    const likesMatch = text.match(/(\d+)\s+likes?/i);
    if (likesMatch?.[1]) {
      metadata.engagement.likes = parseInt(likesMatch[1], 10);
    }

    const commentsMatch = text.match(/(\d+)\s+comments?/i);
    if (commentsMatch?.[1]) {
      metadata.engagement.comments = parseInt(commentsMatch[1], 10);
    }

    const repostsMatch = text.match(/(\d+)\s+reposts?/i);
    if (repostsMatch?.[1]) {
      metadata.engagement.reposts = parseInt(repostsMatch[1], 10);
    }

    const viewsMatch = text.match(/(\d+)\s+impressions?/i);
    if (viewsMatch?.[1]) {
      metadata.engagement.views = parseInt(viewsMatch[1], 10);
    }

    // Extract author
    const authorMatch = text.match(/(\w+\s+\w+)\s+\1/);
    if (authorMatch) {
      metadata.author = authorMatch[1];
    }

    // Extract hashtags
    const hashtagMatches = text.match(/#\w+/g);
    metadata.hashtags = hashtagMatches || [];

    // Extract mentions
    const mentionMatches = text.match(/@(\w+)/g);
    metadata.mentions = mentionMatches ? mentionMatches.map(m => m.slice(1)) : [];

    return metadata;
  }

  private extractPostContent(lines: string[]): { content: string; links: Link[]; word_count: number; metadata: Metadata } {
    const contentLines: string[] = [];
    const links: Link[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      
      // Extract links and their titles
      const urlPatterns = [
        /(https?:\/\/\S+)/,
        /(www\.\S+)/,
        /(\w+\.(com|org|io|dev|ai|co|uk)\S*)/
      ];

      let foundUrl: string | null = null;
      for (const pattern of urlPatterns) {
        const match = line.match(pattern);
        if (match?.[1]) {
          const url = match[1];
          if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('www.')) {
            foundUrl = url;
            break;
          }
        }
      }

      if (foundUrl) {
        let title = line.replace(foundUrl, '').trim();
        
        // Clean up common URL artifacts
        title = title.replace(/^[-•]\s*/, '').trim();

        if (!title || title.length < 3 || ['…more', 'read more', 'link'].includes(title.toLowerCase())) {
          // Look for title in next few lines
          for (let j = i + 1; j < Math.min(i + 6, lines.length); j++) {
            const potentialTitle = lines[j]?.trim();
            if (potentialTitle && 
                potentialTitle.length > 3 && 
                !/\d+/.test(potentialTitle) &&
                !/^\w+\.\w+$/.test(potentialTitle) &&
                !/(like|comment|repost|impression)/i.test(potentialTitle)) {
              title = potentialTitle;
              break;
            }
          }
        }

        links.push({
          url: foundUrl,
          title: title && title.length > 3 ? title : undefined
        });
        continue;
      }

      const cleaned = this.cleanLine(line);
      if (cleaned) {
        contentLines.push(cleaned);
      }
    }

    // Join and clean up content
    let content = contentLines.join('\n');
    
    // Remove duplicate consecutive lines and clean duplicate usernames
    const linesSplit = content.split('\n');
    const cleanedLines: string[] = [];
    let prevLine: string | null = null;

    for (const line of linesSplit) {
      let processedLine = line;

      // Remove duplicate usernames
      if (line.includes('Igor WarzochaIgor Warzocha')) {
        processedLine = 'Igor Warzocha';
      }

      // Skip lines that are just profile photos, empty content, job titles, or other people's content
      if (['Photo of Igor Warzocha', 'Igor Warzocha'].includes(processedLine) || 
          processedLine.includes('Delivering Strategic Insights') ||
          processedLine.includes('Eduardo Ordax') ||
          processedLine.includes('🤖 Generative AI Lead @ AWS') ||
          processedLine.startsWith('🚨') ||
          processedLine.startsWith('🎓') ||
          processedLine.startsWith('📚') ||
          processedLine.startsWith('🧠') ||
          processedLine.startsWith('🎥') ||
          processedLine.startsWith('🗓️') ||
          processedLine.trim().length < 5) {
        continue;
      }

      // Remove duplicate consecutive lines
      if (processedLine !== prevLine) {
        cleanedLines.push(processedLine);
      }
      prevLine = processedLine;
    }

    content = cleanedLines.join('\n').trim();
    const wordCount = content ? content.split(/\s+/).length : 0;

    return {
      content,
      links,
      word_count: wordCount,
      metadata: this.extractMetadata(lines)
    };
  }

  private splitIntoPosts(feedContent: string): string[][] {
    const lines = feedContent.split('\n');
    const posts: string[][] = [];
    let currentPost: string[] = [];

    for (const line of lines) {
      const trimmed = line.trim();

      // Use explicit post boundaries based on what we see in the feed
      const isNewPost = [
        "Igor's profile photo",
        'Photo of Igor Warzocha',
        'Feed post number',
        "View Igor Warzocha's open to work graphic link",
        'View Craig Hepburn',
        'View Milan Gregory',
        'View Ethan Mollick'
      ].some(pattern => trimmed.startsWith(pattern));

      if (isNewPost && currentPost.length > 0) {
        posts.push(currentPost);
        currentPost = [trimmed];
      } else if (isNewPost) {
        currentPost = [trimmed];
      } else {
        currentPost.push(trimmed);
      }
    }

    // Don't forget the last post
    if (currentPost.length > 0) {
      posts.push(currentPost);
    }

    return posts;
  }

  parseFeed(feedContent: string): Post[] {
    const postsData: Post[] = [];
    const posts = this.splitIntoPosts(feedContent);

    for (let i = 0; i < posts.length; i++) {
      const postLines = posts[i];
      if (!postLines) continue;
      
      const isRepost = this.isRepost(postLines);
      const isOriginal = this.isOriginalPost(postLines);

      // Skip reposts unless explicitly included
      if (isRepost && !this.includeReposts) continue;

      // Skip if we only want original posts by specific user and this isn't one
      if (this.username && !isOriginal) continue;

      const postData = this.extractPostContent(postLines);

      if (postData.content && postData.content.trim().length > 10) {
        const engagement = postData.metadata.engagement;
        const totalEngagement = Object.values(engagement).filter(v => v !== undefined).reduce((sum, v) => sum + (v || 0), 0);
        const engagementRate = engagement.views ? totalEngagement / engagement.views : 0;

        postsData.push({
          post_id: `post_${i + 1}`,
          post_number: i + 1,
          type: isRepost ? 'repost' : 'original',
          author: postData.metadata.author,
          timestamp: postData.metadata.timestamp,
          content: {
            text: postData.content,
            word_count: postData.word_count,
            hashtags: postData.metadata.hashtags || [],
            mentions: postData.metadata.mentions || []
          },
          links: postData.links,
          engagement,
          performance: {
            total_engagement: totalEngagement,
            engagement_rate: Math.round(engagementRate * 10000) / 10000
          },
          raw_line_count: postLines.length
        });
      }
    }

    return postsData;
  }
}