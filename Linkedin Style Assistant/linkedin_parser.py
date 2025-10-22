#!/usr/bin/env python3
"""
LinkedIn Feed Parser - Extract clean post content from LinkedIn feeds
Filters out reposts and UI fluff, keeping only original user content
"""

import re
import json
import argparse
from typing import List, Dict, Optional
from pathlib import Path


class LinkedInParser:
    def __init__(self, username: Optional[str] = None, include_reposts: bool = False):
        self.username = username
        self.include_reposts = include_reposts
        self.fluff_patterns = [
            r'.*profile photo.*',
            r'.*reposted this.*',
            r'View.*graphic link.*',
            r'.*•.*•.*',
            r'.*Former Chief.*',
            r'.*Delivering Strategic.*',
            r'.*\d+[hd].*\d+ hours ago.*',
            r'.*\d+[hd].*\d+ days ago.*',
            r'.*Visible to anyone.*',
            r'Follow',
            r'Like',
            r'Comment',
            r'Repost',
            r'Send',
            r'Feed post number.*',
            r'Photo of.*',
            r'likeinsightfulcelebrate',
            r'likecelebrateinsightful',
            r'likeinsightfullove',
            r'funny',
            r'love',
            r'\d+ impressions',
            r'View analytics',
            r'\d+ comments',
            r'\d+ reposts',
            r'You and \d+ others',
            r'Activate to view larger image.*',
            r'No alternative text.*',
            r'…more',
            r'Play',
            r'^\w+\.\w+$',  # Domain names (only if standalone)
            r'^\w+@\w+',  # Partial emails/usernames
            r'^\d+\s+followers.*',  # Follower counts
            r'^.*\d+\s+others.*',  # "You and X others"
            r'^\d+\s+followers\d+\s+followers.*',  # Duplicate follower counts
            r'graphical user interface, text, application, email',  # Image alt text
        ]
        
    def is_repost(self, lines: List[str]) -> bool:
        """Check if this is a repost by looking for repost indicators"""
        text = ' '.join(lines[:10])  # Check first 10 lines
        return bool(re.search(r'.*reposted this.*', text))
    
    def is_original_post(self, lines: List[str]) -> bool:
        """Check if this is an original post by the target user"""
        text = ' '.join(lines[:30])  # Check more lines for username
        if self.username:
            # Look for specific patterns that indicate Igor's original posts
            has_view_pattern = f"View {self.username}'s" in text
            has_verified_pattern = "• YouVerified • You" in text
            has_username = self.username.lower() in text.lower()
            
            # Original posts have either the view pattern OR verified pattern
            is_igor_post = has_view_pattern or has_verified_pattern
            
            return is_igor_post and not self.is_repost(lines)
        return not self.is_repost(lines)
    
    def clean_line(self, line: str) -> Optional[str]:
        """Remove fluff patterns from a line"""
        line = line.strip()
        if not line:
            return None
            
        # Check against fluff patterns (more selective)
        for pattern in self.fluff_patterns:
            if re.match(pattern, line, re.IGNORECASE):
                return None
        
        # Preserve hashtags but clean them up for analysis
        line = re.sub(r'hashtag#', '#', line)
        
        # Clean up extra whitespace
        line = re.sub(r'\s+', ' ', line).strip()
        
        return line if line else None
    
    def extract_metadata(self, lines: List[str]) -> Dict:
        """Extract metadata from post lines"""
        metadata = {
            'timestamp': None,
            'engagement': {'likes': None, 'comments': None, 'reposts': None, 'views': None},
            'author': None,
            'hashtags': [],
            'mentions': []
        }
        
        text = ' '.join(lines)
        
        # Extract timestamp
        time_match = re.search(r'(\d+[hd]).*?(\d+ hours? ago|\d+ days? ago)', text)
        if time_match:
            metadata['timestamp'] = time_match.group(0)
        
        # Extract engagement metrics
        likes_match = re.search(r'(\d+)\s+likes?', text, re.IGNORECASE)
        if likes_match:
            metadata['engagement']['likes'] = int(likes_match.group(1))
            
        comments_match = re.search(r'(\d+)\s+comments?', text, re.IGNORECASE)
        if comments_match:
            metadata['engagement']['comments'] = int(comments_match.group(1))
            
        reposts_match = re.search(r'(\d+)\s+reposts?', text, re.IGNORECASE)
        if reposts_match:
            metadata['engagement']['reposts'] = int(reposts_match.group(1))
            
        views_match = re.search(r'(\d+)\s+impressions?', text, re.IGNORECASE)
        if views_match:
            metadata['engagement']['views'] = int(views_match.group(1))
        
        # Extract author
        author_match = re.search(r'(\w+\s+\w+)\s+\1', text)  # Duplicate names
        if author_match:
            metadata['author'] = author_match.group(1)
        
        # Extract hashtags
        hashtag_matches = re.findall(r'#\w+', text)
        metadata['hashtags'] = hashtag_matches
        
        # Extract mentions
        mention_matches = re.findall(r'@(\w+)', text)
        metadata['mentions'] = mention_matches
        
        return metadata
    
    def extract_post_content(self, lines: List[str]) -> Dict:
        """Extract clean content and links from post lines"""
        content_lines = []
        links = []
        
        for i, line in enumerate(lines):
            # Extract links and their titles (more comprehensive patterns)
            url_patterns = [
                r'(https?://\S+)',
                r'(www\.\S+)',
                r'(\w+\.(com|org|io|dev|ai|co|uk)\S*)'
            ]
            
            found_url = None
            for pattern in url_patterns:
                match = re.search(pattern, line)
                if match:
                    found_url = match.group(1)
                    # Ensure it's a complete URL
                    if not found_url.startswith(('http://', 'https://', 'www.')):
                        continue
                    break
            
            if found_url:
                url = found_url
                # Try to extract title from context
                title = line.replace(url, '').strip()
                
                # Clean up common URL artifacts
                title = re.sub(r'^[-•]\s*', '', title).strip()
                
                if not title or len(title) < 3 or title.lower() in ['…more', 'read more', 'link']:
                    # Look for title in next few lines (wider search)
                    for j in range(i + 1, min(i + 6, len(lines))):
                        potential_title = lines[j].strip()
                        # Skip lines that are clearly not titles
                        if (potential_title and 
                            len(potential_title) > 3 and 
                            not re.match(r'.*\d+.*', potential_title) and
                            not re.match(r'^\w+\.\w+$', potential_title) and
                            not re.match(r'.*(like|comment|repost|impression).*', potential_title, re.IGNORECASE)):
                            title = potential_title
                            break
                
                links.append({
                    'url': url,
                    'title': title if title and len(title) > 3 else None
                })
                continue  # Skip adding URL to content
            
            cleaned = self.clean_line(line)
            if cleaned:
                content_lines.append(cleaned)
        
        # Join and clean up
        content = '\n'.join(content_lines)
        
        # Remove duplicate consecutive lines and clean duplicate usernames
        lines_split = content.split('\n')
        cleaned_lines = []
        prev_line = None
        
        for line in lines_split:
            # Remove duplicate usernames (e.g., "Igor WarzochaIgor Warzocha")
            if 'Igor WarzochaIgor Warzocha' in line:
                line = 'Igor Warzocha'
            
            # Skip lines that are just profile photos, empty content, job titles, or other people's content
            if (line in ['Photo of Igor Warzocha', 'Igor Warzocha'] or 
                'Delivering Strategic Insights' in line or
                'Eduardo Ordax' in line or
                '🤖 Generative AI Lead @ AWS' in line or
                line.startswith('🚨') or
                line.startswith('🎓') or
                line.startswith('📚') or
                line.startswith('🧠') or
                line.startswith('🎥') or
                line.startswith('🗓️') or
                len(line.strip()) < 5):
                continue
            
            # Remove duplicate consecutive lines
            if line != prev_line:
                cleaned_lines.append(line)
            prev_line = line
        
        final_content = '\n'.join(cleaned_lines).strip()
        
        # Calculate word count
        word_count = len(final_content.split()) if final_content else 0
        
        return {
            'content': final_content,
            'links': links,
            'word_count': word_count,
            'metadata': self.extract_metadata(lines)
        }
    
    def split_into_posts(self, content: str) -> List[List[str]]:
        """Split feed content into individual posts using reliable boundaries"""
        lines = content.split('\n')
        posts = []
        current_post = []
        
        for i, line in enumerate(lines):
            line = line.strip()
            
            # Use explicit post boundaries based on what we see in the feed
            is_new_post = (
                line.startswith('Igor\'s profile photo') or
                line.startswith('Photo of Igor Warzocha') or
                line.startswith('Feed post number') or
                line.startswith('View Igor Warzocha\'s open to work graphic link') or
                line.startswith('View Craig Hepburn') or
                line.startswith('View Milan Gregory') or
                line.startswith('View Ethan Mollick')
            )
            
            if is_new_post and current_post:
                # Save previous post
                posts.append(current_post)
                current_post = [line]
            elif is_new_post:
                current_post = [line]
            else:
                current_post.append(line)
        
        # Don't forget the last post
        if current_post:
            posts.append(current_post)
            
        return posts
    
    def parse_feed(self, feed_content: str) -> List[Dict]:
        """Parse LinkedIn feed and extract clean posts"""
        posts_data = []
        posts = self.split_into_posts(feed_content)
        
        for i, post_lines in enumerate(posts):
            is_repost = self.is_repost(post_lines)
            is_original = self.is_original_post(post_lines)
            
            # Skip reposts unless explicitly included
            if is_repost and not self.include_reposts:
                continue
            
            # Skip if we only want original posts by specific user and this isn't one
            if self.username and not is_original:
                continue
            
            post_data = self.extract_post_content(post_lines)
            
            content_text = post_data['content']['text'] if isinstance(post_data['content'], dict) else post_data['content']
            if content_text and len(content_text.strip()) > 10:  # Only include posts with substantial content
                # Calculate performance metrics
                engagement = post_data['metadata']['engagement']
                total_engagement = sum(v for v in engagement.values() if v is not None)
                engagement_rate = total_engagement / 1000 if engagement.get('views') else 0  # Rough estimate
                
                posts_data.append({
                    'post_id': f"post_{i + 1}",
                    'post_number': i + 1,
                    'type': 'repost' if is_repost else 'original',
                    'author': post_data['metadata']['author'],
                    'timestamp': post_data['metadata']['timestamp'],
                    'content': {
                        'text': content_text,
                        'word_count': post_data['word_count'],
                        'hashtags': post_data['metadata']['hashtags'],
                        'mentions': post_data['metadata']['mentions']
                    },
                    'links': post_data['links'],
                    'engagement': engagement,
                    'performance': {
                        'total_engagement': total_engagement,
                        'engagement_rate': round(engagement_rate, 4)
                    },
                    'raw_line_count': len(post_lines)
                })
        
        return posts_data


def load_style_prompt():
    """Load the style generation prompt from file"""
    try:
        prompt_file = '/home/igorw/Documents/linkedin parser/style_generation_prompt.md'
        with open(prompt_file, 'r', encoding='utf-8') as f:
            return f.read().strip()
    except Exception as e:
        print(f"Warning: Could not load style prompt: {e}")
        return None


def main():
    parser = argparse.ArgumentParser(description='Parse LinkedIn feed and extract clean post content')
    parser.add_argument('input_file', help='Path to the LinkedIn feed file')
    parser.add_argument('-u', '--username', help='Filter posts by username (original posts only)')
    parser.add_argument('-f', '--format', choices=['text', 'json', 'markdown'], default='text', 
                       help='Output format (default: text)')
    parser.add_argument('--both', action='store_true',
                       help='Output both text and markdown files (style prompt only added to markdown)')
    parser.add_argument('--include-reposts', action='store_true',
                       help='Include reposts in output (default: filter out reposts)')
    parser.add_argument('--style-prompt', action='store_true',
                       help='Add style generation prompt to top of markdown output')
    parser.add_argument('-o', '--output', help='Output file (default: stdout)')
    
    args = parser.parse_args()
    
    # Read input file
    try:
        with open(args.input_file, 'r', encoding='utf-8') as f:
            feed_content = f.read()
    except FileNotFoundError:
        print(f"Error: File '{args.input_file}' not found")
        return 1
    except Exception as e:
        print(f"Error reading file: {e}")
        return 1
    
    # Parse feed
    parser_instance = LinkedInParser(args.username, args.include_reposts)
    posts = parser_instance.parse_feed(feed_content)
    
    # Generate outputs
    outputs = {}
    
    # JSON output
    json_output = json.dumps(posts, indent=2, ensure_ascii=False)
    
    # Text output (clean, pure text)
    text_lines = []
    for post in posts:
        text_lines.append(f"=== Post {post['post_number']} ({post['type']}) ===")
        text_lines.append(post['content']['text'] if isinstance(post['content'], dict) else post['content'])
        
        if post['links']:
            text_lines.append("\nLinks:")
            for link in post['links']:
                if link['title']:
                    text_lines.append(f"  • {link['title']}")
                text_lines.append(f"  {link['url']}")
        
        text_lines.append("")
    text_output = '\n'.join(text_lines)
    
    # Markdown output (clean, pure text)
    md_lines = []
    
    # Add style generation prompt at the top if requested
    if args.style_prompt:
        style_prompt = load_style_prompt()
        if style_prompt:
            md_lines.append(style_prompt)
            md_lines.append("")
            md_lines.append("")
    
    for post in posts:
        md_lines.append(f"## Post {post['post_number']} ({post['type']})")
        md_lines.append("")
        md_lines.append(post['content']['text'] if isinstance(post['content'], dict) else post['content'])
        md_lines.append("")
        
        if post['links']:
            md_lines.append("**Links:**")
            for link in post['links']:
                if link['title']:
                    md_lines.append(f"- [{link['title']}]({link['url']})")
                else:
                    md_lines.append(f"- {link['url']}")
            md_lines.append("")
        
        md_lines.append("---")
        md_lines.append("")
    markdown_output = '\n'.join(md_lines)
    
    # Determine what to output
    if args.both:
        outputs = {
            'json': json_output,
            'text': text_output,
            'markdown': markdown_output
        }
    elif args.format == 'json':
        outputs['json'] = json_output
    elif args.format == 'markdown':
        outputs['markdown'] = markdown_output
    else:
        outputs['text'] = text_output
    
    # Write outputs
    if args.output:
        base_name = args.output.rsplit('.', 1)[0] if '.' in args.output else args.output
        
        for format_type, content in outputs.items():
            if format_type == 'json':
                filename = f"{base_name}.json"
            elif format_type == 'markdown':
                filename = f"{base_name}.md"
            else:
                filename = f"{base_name}.txt"
            
            try:
                with open(filename, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Output written to {filename}")
            except Exception as e:
                print(f"Error writing {filename}: {e}")
    else:
        # Print to stdout (first format only)
        first_output = next(iter(outputs.values()))
        print(first_output)
    
    print(f"\nProcessed {len(posts)} posts")
    if args.username:
        original_count = sum(1 for p in posts if p['type'] == 'original')
        print(f"Original posts by {args.username}: {original_count}")
    
    return 0


if __name__ == '__main__':
    exit(main())