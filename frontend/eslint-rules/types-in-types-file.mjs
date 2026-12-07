import { baseName } from './helpers.mjs';

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Types and interfaces live in types.ts (STYLE.md §5).' },
    schema: [],
    messages: {
      declaration: 'Move this type to a types.ts file beside the component that uses it.',
      literal: 'Inline object types are not allowed here. Declare an interface in types.ts.',
    },
  },
  create(context) {
    const fileName = baseName(context);
    if (fileName === 'types.ts') return {};
    const forbidLiterals = fileName.endsWith('.tsx') || fileName === 'styled.ts';
    const reportDeclaration = (node) => {
      // `declare module` augmentation blocks may need interfaces; allow them.
      if (context.sourceCode.getAncestors(node).some((ancestor) => ancestor.type === 'TSModuleDeclaration')) return;
      context.report({ node, messageId: 'declaration' });
    };
    return {
      TSInterfaceDeclaration: reportDeclaration,
      TSTypeAliasDeclaration: reportDeclaration,
      TSEnumDeclaration: reportDeclaration,
      TSTypeLiteral(node) {
        if (forbidLiterals) context.report({ node, messageId: 'literal' });
      },
    };
  },
};
