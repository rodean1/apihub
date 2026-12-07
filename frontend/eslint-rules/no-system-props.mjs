import { jsxName } from './helpers.mjs';

const SYSTEM_PROPS = new Set([
  'm', 'mt', 'mb', 'ml', 'mr', 'mx', 'my',
  'p', 'pt', 'pb', 'pl', 'pr', 'px', 'py',
  'color', 'bgcolor', 'fontSize', 'fontWeight', 'width', 'height', 'display',
]);

/** Typography's `color` prop is part of its component API, so it stays allowed there. */
const ALLOWED_PER_COMPONENT = { Typography: new Set(['color']) };

const TARGET_COMPONENTS = new Set(['Box', 'Typography']);

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow MUI system props on Box/Typography; use sx (STYLE.md §3).' },
    schema: [],
    messages: { systemProp: 'System prop "{{name}}" is not allowed on <{{component}}>. Use sx instead.' },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const component = jsxName(node.name);
        if (!component || !TARGET_COMPONENTS.has(component)) return;
        for (const attribute of node.attributes) {
          if (attribute.type !== 'JSXAttribute') continue;
          const name = jsxName(attribute.name);
          if (!name || !SYSTEM_PROPS.has(name)) continue;
          if (ALLOWED_PER_COMPONENT[component]?.has(name)) continue;
          context.report({ node: attribute, messageId: 'systemProp', data: { name, component } });
        }
      },
    };
  },
};
