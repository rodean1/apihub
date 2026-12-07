import type { PathSegment } from './types';

/** Splits "/jobs/{jobId}/log" into plain and {param} segments for highlighting. */
export function splitPathParams(path: string): PathSegment[] {
  return path
    .split(/(\{[^}]+\})/)
    .filter((text) => text !== '')
    .map((text) => ({ text, isParam: /^\{[^}]+\}$/.test(text) }));
}
