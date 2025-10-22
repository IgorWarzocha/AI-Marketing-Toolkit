/**
 * Command-line interface for LinkedIn feed parser
 * Handles argument parsing and orchestrates the parsing process
 */

import { Command } from 'commander';
import { LinkedInParser } from './linkedin-parser';
import { OutputFormatter } from './output-formatter';
import type { OutputFormat, OutputOptions } from './types';

const program = new Command();

program
  .name('linkedin-parser')
  .description('Parse LinkedIn feed and extract clean post content')
  .version('1.0.0');

program
  .argument('<input_file>', 'Path to the LinkedIn feed file')
  .option('-u, --username <username>', 'Filter posts by username (original posts only)')
  .option('-f, --format <format>', 'Output format', 'text')
  .option('--both', 'Output both text and markdown files (style prompt only added to markdown)')
  .option('--include-reposts', 'Include reposts in output (default: filter out reposts)')
  .option('--style-prompt', 'Add style generation prompt to top of markdown output')
  .option('-o, --output <output>', 'Output file (default: stdout)')
  .action(async (inputFile: string, options: OutputOptions) => {
    try {
      // Validate output format
      const validFormats: OutputFormat[] = ['text', 'json', 'markdown'];
      if (!validFormats.includes(options.format as OutputFormat)) {
        throw new Error(`Invalid format: ${options.format}. Must be one of: ${validFormats.join(', ')}`);
      }

      // Read input file
      const file = Bun.file(inputFile);
      const feedContent = await file.text();
      
      // Parse feed
      const parser = new LinkedInParser({
        username: options.username,
        includeReposts: options.includeReposts || false
      });
      
      const posts = parser.parseFeed(feedContent);
      
      // Generate outputs
      const formatter = new OutputFormatter();
      const outputs = await formatter.generateOutputs(posts, options);
      
      // Write outputs - always save to outputs folder relative to CLI location
      const cliDir = new URL('.', import.meta.url).pathname;
      const outputsDir = `${cliDir}outputs`;
      const baseName = options.output 
        ? options.output.includes('.') 
          ? options.output.slice(0, options.output.lastIndexOf('.'))
          : options.output
        : 'linkedin_analysis';
      
      for (const [format, content] of Object.entries(outputs)) {
        let filename: string;
        switch (format) {
          case 'json':
            filename = `${baseName}.json`;
            break;
          case 'markdown':
            filename = `${baseName}.md`;
            break;
          default:
            filename = `${baseName}.txt`;
          }
        
        const outputPath = `${outputsDir}/${filename}`;
        await Bun.write(outputPath, content);
        console.log(`Output written to ${outputPath}`);
      }
      
      // Only print to stdout if no output file was specified
      if (!options.output) {
        // Print to stdout (first format only)
        const firstOutput = Object.values(outputs)[0];
        console.log(firstOutput);
      }
      
      console.log(`\nProcessed ${posts.length} posts`);
      if (options.username) {
        const originalCount = posts.filter(p => p.type === 'original').length;
        console.log(`Original posts by ${options.username}: ${originalCount}`);
      }
      
    } catch (error) {
      if (error instanceof Error && error.message.includes('No such file or directory')) {
        console.error(`Error: File '${inputFile}' not found`);
      } else if (error instanceof Error) {
        console.error(`Error: ${error.message}`);
      } else {
        console.error('An unknown error occurred');
      }
      process.exit(1);
    }
  });

program.parse();