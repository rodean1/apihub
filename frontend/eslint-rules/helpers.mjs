import path from 'node:path';

/** Base name of the file being linted, e.g. "styled.ts". */
export const baseName = (context) => path.basename(context.filename ?? context.getFilename());

/** Normalized path with forward slashes, for suffix checks. */
export const normalizedPath = (context) => (context.filename ?? context.getFilename()).split(path.sep).join('/');

/** Name of a JSX attribute or element (`Box`, `sx`), or null for namespaced/member names. */
export const jsxName = (node) => (node && node.type === 'JSXIdentifier' ? node.name : null);

/** True when `node` sits somewhere inside a JSX attribute's value, e.g. slotProps={{ input: { sx } }}. */
export const isInsideJsxAttribute = (context, node) =>
  context.sourceCode.getAncestors(node).some((ancestor) => ancestor.type === 'JSXAttribute');

/** Name of a non-computed object property key, or null. */
export const propertyKeyName = (property) => {
  if (property.type !== 'Property' || property.computed) return null;
  if (property.key.type === 'Identifier') return property.key.name;
  if (property.key.type === 'Literal' && typeof property.key.value === 'string') return property.key.value;
  return null;
};
