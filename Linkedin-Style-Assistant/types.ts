/**
 * Type definitions for LinkedIn feed parser
 * Defines structured data schemas for posts, metadata, and engagement metrics
 */

export interface Engagement {
  likes?: number;
  comments?: number;
  reposts?: number;
  views?: number;
}

export interface Metadata {
  timestamp?: string;
  engagement: Engagement;
  author?: string;
  hashtags: string[];
  mentions: string[];
}

export interface Link {
  url: string;
  title?: string;
}

export interface Content {
  text: string;
  word_count: number;
  hashtags: string[];
  mentions: string[];
}

export interface Performance {
  total_engagement: number;
  engagement_rate: number;
}

export interface Post {
  post_id: string;
  post_number: number;
  type: 'original' | 'repost';
  author?: string;
  timestamp?: string;
  content: Content;
  links: Link[];
  engagement: Engagement;
  performance: Performance;
  raw_line_count: number;
}

export interface ParserOptions {
  username?: string;
  includeReposts: boolean;
}

export type OutputFormat = 'text' | 'json' | 'markdown';

export interface OutputOptions {
  format: OutputFormat;
  both?: boolean;
  stylePrompt?: boolean;
  output?: string;
  username?: string;
  includeReposts?: boolean;
}