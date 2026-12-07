import { isInsideJsxAttribute, jsxName, propertyKeyName } from './helpers.mjs';

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Limit inline sx styles per element (STYLE.md §3).' },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 0 } },
        additionalProperties: false,
      },
    ],
    messages: {
      tooMany: 'sx has {{count}} inline styles (max {{max}}). Move them to a styled component in styled.ts.',
      notLiteral: 'sx must be an object literal written on the element so its inline styles can be counted.',
      spread: 'Do not spread into sx. Use a styled component in styled.ts instead.',
    },
  },
  create(context) {
    const max = context.options[0]?.max ?? 3;
    const checkSx = (node, expression) => {
      if (!expression || expression.type !== 'ObjectExpression') {
        context.report({ node, messageId: 'notLiteral' });
        return;
      }
      if (expression.properties.some((property) => property.type === 'SpreadElement')) {
        context.report({ node, messageId: 'spread' });
        return;
      }
      const count = expression.properties.length;
      if (count > max) {
        context.report({ node, messageId: 'tooMany', data: { count: String(count), max: String(max) } });
      }
    };
    return {
      JSXAttribute(node) {
        if (jsxName(node.name) !== 'sx') return;
        checkSx(node, node.value?.type === 'JSXExpressionContainer' ? node.value.expression : null);
      },
      // sx passed through component slots: slotProps={{ input: { sx: {...} } }}, inputProps={{ sx }}.
      Property(node) {
        if (propertyKeyName(node) !== 'sx' || !isInsideJsxAttribute(context, node)) return;
        checkSx(node, node.shorthand ? null : node.value);
      },
    };
  },
};
