import { baseName } from './helpers.mjs';

/** Modules that export a named `styled`. */
const NAMED_STYLED_SOURCES = new Set(['@mui/material/styles', '@mui/material', '@mui/system', '@mui/styled-engine']);
/** Modules whose default export is `styled`. */
const DEFAULT_STYLED_SOURCES = new Set(['@emotion/styled', '@mui/styled-engine']);

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'styled() is only called in styled.ts files (STYLE.md §4).' },
    schema: [],
    messages: { wrongFile: 'Call styled() only in a styled.ts file beside the component that uses it.' },
  },
  create(context) {
    if (baseName(context) === 'styled.ts') return {};
    const styledNames = new Set();
    const namespaceNames = new Set();
    const report = (node) => context.report({ node, messageId: 'wrongFile' });
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        for (const specifier of node.specifiers) {
          if (
            specifier.type === 'ImportSpecifier' &&
            specifier.imported.name === 'styled' &&
            NAMED_STYLED_SOURCES.has(source)
          ) {
            styledNames.add(specifier.local.name);
          } else if (specifier.type === 'ImportDefaultSpecifier' && DEFAULT_STYLED_SOURCES.has(source)) {
            styledNames.add(specifier.local.name);
          } else if (specifier.type === 'ImportNamespaceSpecifier' && NAMED_STYLED_SOURCES.has(source)) {
            namespaceNames.add(specifier.local.name);
          }
        }
      },
      // styled(Box)(...)
      CallExpression(node) {
        if (node.callee.type === 'Identifier' && styledNames.has(node.callee.name)) report(node);
      },
      MemberExpression(node) {
        if (node.object.type !== 'Identifier') return;
        // styled.div(...) / styled.div`...`
        if (styledNames.has(node.object.name)) report(node);
        // Styles.styled(...)
        else if (
          namespaceNames.has(node.object.name) &&
          !node.computed &&
          node.property.type === 'Identifier' &&
          node.property.name === 'styled'
        ) {
          report(node);
        }
      },
    };
  },
};
