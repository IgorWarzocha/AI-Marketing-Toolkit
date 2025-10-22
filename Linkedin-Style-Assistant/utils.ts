/**
 * Utility functions for LinkedIn feed parser
 * Helper functions that support the main parsing functionality
 */

/**
 * Validates if a string looks like a valid URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts the base filename from a path, removing extension
 */
export function getBaseFilename(path: string): string {
  const lastDotIndex = path.lastIndexOf('.');
  return lastDotIndex > 0 ? path.slice(0, lastDotIndex) : path;
}

/**
 * Calculates engagement rate based on total engagement and views
 */
export function calculateEngagementRate(totalEngagement: number, views?: number): number {
  if (!views || views === 0) return 0;
  return Math.round((totalEngagement / views) * 10000) / 10000;
}

/**
 * Safely extracts a number from a string match
 */
export function extractNumber(match: RegExpMatchArray | null): number | undefined {
  return match?.[1] ? parseInt(match[1], 10) : undefined;
}

/**
 * Removes duplicate consecutive items from an array
 */
export function removeConsecutiveDuplicates<T>(items: T[]): T[] {
  const result: T[] = [];
  let previous: T | undefined;
  
  for (const item of items) {
    if (item !== previous) {
      result.push(item);
      previous = item;
    }
  }
  
  return result;
}

/**
 * Checks if a line contains only UI fluff that should be filtered out
 */
export function isUiFluff(line: string): boolean {
  const uiPatterns = [
    /^Follow$/i,
    /^Like$/i,
    /^Comment$/i,
    /^Repost$/i,
    /^Send$/i,
    /^Play$/i,
    /^funny$/i,
    /^love$/i,
    /View analytics/i,
    /Activate to view larger image/i,
    /No alternative text/i,
    /…more/i,
    /graphical user interface, text, application, email/i
  ];
  
  return uiPatterns.some(pattern => pattern.test(line));
}

/**
 * Normalizes hashtags by removing 'hashtag#' prefix
 */
export function normalizeHashtags(text: string): string {
  return text.replace(/hashtag#/g, '#');
}

/**
 * Extracts clean text from a line that may contain URLs
 */
export function extractTextWithoutUrls(line: string): string {
  const urlPatterns = [
    /(https?:\/\/\S+)/,
    /(www\.\S+)/,
    /(\w+\.(com|org|io|dev|ai|co|uk)\S*)/
  ];
  
  let cleaned = line;
  for (const pattern of urlPatterns) {
    cleaned = cleaned.replace(pattern, '').trim();
  }
  
  return cleaned;
}