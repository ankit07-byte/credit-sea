import { XMLParser } from 'fast-xml-parser';

const parserOptions = {
  ignoreAttributes: false,
  parseTagValue: true,
  trimValues: true,
  ignoreDeclaration: true,
  parseTrueNumberOnly: true,
};

export const xmlParser = new XMLParser(parserOptions);

/**
 * Safely navigate nested object paths
 * @param obj The object to navigate
 * @param path The path as a string (e.g., 'a.b.c')
 * @param fallback Fallback value if path doesn't exist
 * @returns The value at the path or fallback
 */
export function getPath(obj: any, path: string, fallback: any = null): any {
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current === null || current === undefined) {
      return fallback;
    }
    current = current[key];
  }
  
  return current !== undefined ? current : fallback;
}

/**
 * Normalize empty strings and "?" to null
 * @param value The value to normalize
 * @returns Normalized value
 */
export function normalizeValue(value: any): any {
  if (value === '' || value === '?' || value === undefined) {
    return null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' || trimmed === '?' ? null : trimmed;
  }
  return value;
}

/**
 * Parse XML string to JSON object
 * @param xmlString The XML string to parse
 * @returns Parsed JSON object
 */
export function parseXml(xmlString: string): any {
  return xmlParser.parse(xmlString);
}

/**
 * Convert YYYYMMDD date string to ISO date string
 * @param dateStr Date string in YYYYMMDD format
 * @returns ISO date string or null
 */
export function parseDate(dateStr: string | number | null): string | null {
  if (!dateStr) return null;
  
  const str = String(dateStr);
  if (str.length !== 8) return null;
  
  const year = str.substring(0, 4);
  const month = str.substring(4, 6);
  const day = str.substring(6, 8);
  
  try {
    const date = new Date(`${year}-${month}-${day}`);
    if (isNaN(date.getTime())) return null;
    return date.toISOString();
  } catch {
    return null;
  }
}

