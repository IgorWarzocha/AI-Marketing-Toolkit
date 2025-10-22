/**
 * Output formatter for LinkedIn feed parser
 * Handles conversion of parsed posts to different output formats
 */

import type { Post, OutputOptions } from './types';

export class OutputFormatter {
  private async loadStylePrompt(): Promise<string | null> {
    try {
      // Decode the URL-encoded path and handle spaces properly
      const moduleDir = decodeURIComponent(new URL('.', import.meta.url).pathname);
      const promptFile = `${moduleDir}style_generation_prompt.md`;
      const file = Bun.file(promptFile);
      const content = await file.text();
      return content;
    } catch (error) {
      return null;
    }
  }

  generateJsonOutput(posts: Post[]): string {
    return JSON.stringify(posts, null, 2);
  }

  generateTextOutput(posts: Post[]): string {
    const lines: string[] = [];
    
    for (const post of posts) {
      lines.push(`=== Post ${post.post_number} (${post.type}) ===`);
      lines.push(post.content.text);
      
      if (post.links.length > 0) {
        lines.push('\nLinks:');
        for (const link of post.links) {
          if (link.title) {
            lines.push(`  • ${link.title}`);
          }
          lines.push(`  ${link.url}`);
        }
      }
      
      lines.push('');
    }
    
    return lines.join('\n');
  }

  async generateMarkdownOutput(posts: Post[], options: OutputOptions): Promise<string> {
    const lines: string[] = [];
    
    // Add style generation prompt at the top if requested
    if (options.stylePrompt) {
      const stylePrompt = await this.loadStylePrompt();
      if (stylePrompt) {
        lines.push(stylePrompt);
        lines.push('');
        lines.push('');
      }
    }
    
    for (const post of posts) {
      lines.push(`## Post ${post.post_number} (${post.type})`);
      lines.push('');
      lines.push(post.content.text);
      lines.push('');
      
      if (post.links.length > 0) {
        lines.push('**Links:**');
        for (const link of post.links) {
          if (link.title) {
            lines.push(`- [${link.title}](${link.url})`);
          } else {
            lines.push(`- ${link.url}`);
          }
        }
        lines.push('');
      }
      
      lines.push('---');
      lines.push('');
    }
    
    return lines.join('\n');
  }

  async generateOutputs(posts: Post[], options: OutputOptions): Promise<Record<string, string>> {
    const outputs: Record<string, string> = {};
    
    // JSON output
    outputs.json = this.generateJsonOutput(posts);
    
    // Text output
    outputs.text = this.generateTextOutput(posts);
    
    // Markdown output
    outputs.markdown = await this.generateMarkdownOutput(posts, options);
    
    // Determine what to output
    if (options.both) {
      return {
        json: outputs.json,
        text: outputs.text,
        markdown: outputs.markdown
      };
    }
    
    switch (options.format) {
      case 'json':
        return { json: outputs.json };
      case 'markdown':
        return { markdown: outputs.markdown };
      default:
        return { text: outputs.text };
    }
  }
}