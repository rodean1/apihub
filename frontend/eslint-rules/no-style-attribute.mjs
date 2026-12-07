import { isInsideJsxAttribute, jsxName, propertyKeyName } from './helpers.mjs';

const BANNED_ATTRIBUTES = new Set(['style', 'css']);

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow style and css props, including inside slot props (STYLE.md §3).' },
    schema: [],
    messages: {
      noStyle: '{{name}} is not allowed. Use sx (up to 3 keys) or a styled component in styled.ts.',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        const name = jsxName(node.name);
        if (name && BANNED_ATTRIBUTES.has(name)) context.report({ node, messageId: 'noStyle', data: { name } });
      },
      // style passed through component slots: slotProps={{ htmlInput: { style } }}, inputProps={{ style }}.
      Property(node) {
        if (propertyKeyName(node) === 'style' && isInsideJsxAttribute(context, node)) {
          context.report({ node, messageId: 'noStyle', data: { name: 'style' } });
        }
      },
    };
  },
};
