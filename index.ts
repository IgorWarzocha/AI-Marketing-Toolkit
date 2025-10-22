/**
 * Main entry point for LinkedIn Style Assistant
 * Exports the CLI functionality for easy access
 */

export { LinkedInParser } from './Linkedin-Style-Assistant/linkedin-parser';
export { OutputFormatter } from './Linkedin-Style-Assistant/output-formatter';
export type { Post, Metadata, Engagement, Link, Content, Performance, ParserOptions, OutputFormat, OutputOptions } from './Linkedin-Style-Assistant/types';

// Run CLI if this file is executed directly
if (import.meta.main) {
  await import('./Linkedin-Style-Assistant/cli');
}