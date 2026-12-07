import { jsxName, normalizedPath } from './helpers.mjs';

const COLOR_FUNCTION = /\b(rgba?|hsla?|oklch)\(/i;
const HEX_COLOR = /#[0-9a-f]{3,8}\b/i;
const EXEMPT_ATTRIBUTES = new Set(['href', 'id']);

/** Hex only counts where a CSS value is expected: object property values and JSX attribute values. */
function isStyleValuePosition(node) {
  let current = node;
  // Climb through template literals to the expression that holds them.
  while (current.parent?.type === 'TemplateLiteral') current = current.parent;
  const parent = current.parent;
  if (!parent) return false;
  if (parent.type === 'Property' && parent.value === current) return true;
  if (parent.type === 'JSXAttribute') return !EXEMPT_ATTRIBUTES.has(jsxName(parent.name));
  if (parent.type === 'JSXExpressionContainer' && parent.parent?.type === 'JSXAttribute') {
    return !EXEMPT_ATTRIBUTES.has(jsxName(parent.parent.name));
  }
  return false;
}

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Colors come from tokens in src/lib/theme.ts (STYLE.md §6).' },
    schema: [],
    messages: { colorLiteral: 'Color literal "{{value}}". Use a token from src/lib/theme.ts (T.*).' },
  },
  create(context) {
    if (normalizedPath(context).endsWith('src/lib/theme.ts')) return {};
    const check = (node, text) => {
      const functionMatch = text.match(COLOR_FUNCTION);
      if (functionMatch) {
        context.report({ node, messageId: 'colorLiteral', data: { value: functionMatch[0] } });
        return;
      }
      const hexMatch = text.match(HEX_COLOR);
      if (hexMatch && isStyleValuePosition(node)) {
        context.report({ node, messageId: 'colorLiteral', data: { value: hexMatch[0] } });
      }
    };
    return {
      Literal(node) {
        if (typeof node.value === 'string') check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.raw);
      },
    };
  },
};
