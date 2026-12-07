import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import maxSxProperties from './max-sx-properties.mjs';
import noColorLiterals from './no-color-literals.mjs';
import noStyleAttribute from './no-style-attribute.mjs';
import noSystemProps from './no-system-props.mjs';
import styledInStyledFile from './styled-in-styled-file.mjs';
import typesInTypesFile from './types-in-types-file.mjs';

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const COMPONENT_FILE = '/repo/src/app/Foo/index.tsx';
const STYLED_FILE = '/repo/src/app/Foo/styled.ts';
const TYPES_FILE = '/repo/src/app/Foo/types.ts';
const HELPERS_FILE = '/repo/src/app/Foo/helpers.ts';
const THEME_FILE = '/repo/src/lib/theme.ts';

ruleTester.run('max-sx-properties', maxSxProperties, {
  valid: [
    { code: '<Box sx={{ p: 2, m: 1, color: T.ink }} />', filename: COMPONENT_FILE, options: [{ max: 3 }] },
    { code: "<Box sx={{ '&:hover': { a: 1, b: 2, c: 3, d: 4 } }} />", filename: COMPONENT_FILE, options: [{ max: 3 }] },
    { code: '<Box sx={{ p: 2, m: 1, color: T.ink }} />', filename: COMPONENT_FILE },
    { code: '<Box />', filename: COMPONENT_FILE },
  ],
  invalid: [
    {
      code: '<Box sx={{ a: 1, b: 2, c: 3, d: 4 }} />',
      filename: COMPONENT_FILE,
      options: [{ max: 3 }],
      errors: [{ message: 'sx has 4 inline styles (max 3). Move them to a styled component in styled.ts.' }],
    },
    {
      code: '<Box sx={styles} />',
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'notLiteral' }],
    },
    {
      code: '<Box sx={[a, b]} />',
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'notLiteral' }],
    },
    {
      code: '<Box sx={{ ...base }} />',
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'spread' }],
    },
    {
      code: '<TextField slotProps={{ input: { sx: { a: 1, b: 2, c: 3, d: 4 } } }} />',
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'tooMany' }],
    },
    {
      code: '<TextField inputProps={{ sx: styles }} />',
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'notLiteral' }],
    },
  ],
});

ruleTester.run('no-style-attribute', noStyleAttribute, {
  valid: [
    { code: '<Box sx={{ p: 1 }} />', filename: COMPONENT_FILE },
    { code: 'const options = { style: "compact" };', filename: COMPONENT_FILE },
  ],
  invalid: [
    { code: "<div style={{ color: 'red' }} />", filename: COMPONENT_FILE, errors: 1 },
    { code: '<TextField slotProps={{ htmlInput: { style: { color: 1 } } }} />', filename: COMPONENT_FILE, errors: 1 },
    { code: '<TextField inputProps={{ style }} />', filename: COMPONENT_FILE, errors: 1 },
    { code: '<div css={{ color: 1 }} />', filename: COMPONENT_FILE, errors: 1 },
  ],
});

ruleTester.run('no-system-props', noSystemProps, {
  valid: [
    { code: '<Typography color="text.secondary">x</Typography>', filename: COMPONENT_FILE },
    { code: '<Stack spacing={2} direction="row" />', filename: COMPONENT_FILE },
    { code: '<Button color="error" />', filename: COMPONENT_FILE },
  ],
  invalid: [
    { code: '<Box mt={2} />', filename: COMPONENT_FILE, errors: 1 },
    { code: '<Box display="flex" />', filename: COMPONENT_FILE, errors: 1 },
    { code: '<Typography fontWeight={600}>x</Typography>', filename: COMPONENT_FILE, errors: 1 },
  ],
});

ruleTester.run('types-in-types-file', typesInTypesFile, {
  valid: [
    { code: 'export interface FooProps { a: string }', filename: TYPES_FILE },
    { code: 'export type Mode = "a" | "b";', filename: TYPES_FILE },
    { code: 'export enum Mode { A, B }', filename: TYPES_FILE },
    { code: 'const [value, setValue] = useState<string | null>(null);', filename: COMPONENT_FILE },
    { code: 'export function f(input: { a: string }) { return input.a; }', filename: HELPERS_FILE },
  ],
  invalid: [
    { code: 'interface Props { a: string }', filename: COMPONENT_FILE, errors: [{ messageId: 'declaration' }] },
    { code: 'type Mode = "a" | "b";', filename: HELPERS_FILE, errors: [{ messageId: 'declaration' }] },
    {
      code: 'export default function Foo({ api }: { api: Api }) { return null; }',
      filename: COMPONENT_FILE,
      errors: [{ messageId: 'literal' }],
    },
    {
      code: 'export const Root = styled(Box)<{ active: boolean }>({});',
      filename: STYLED_FILE,
      errors: [{ messageId: 'literal' }],
    },
    { code: 'enum Mode { A, B }', filename: COMPONENT_FILE, errors: [{ messageId: 'declaration' }] },
  ],
});

const STYLED_IMPORT = "import { styled } from '@mui/material/styles';\n";

ruleTester.run('styled-in-styled-file', styledInStyledFile, {
  valid: [
    { code: `${STYLED_IMPORT}export const Root = styled(Box)({});`, filename: STYLED_FILE },
    { code: 'const Root = styled(Box)({});', filename: COMPONENT_FILE },
  ],
  invalid: [
    {
      code: `${STYLED_IMPORT}const Root = styled(Box)({});`,
      filename: COMPONENT_FILE,
      errors: 1,
    },
    {
      code: `import { styled as muiStyled } from '@mui/material/styles';\nconst Root = muiStyled('div')({});`,
      filename: COMPONENT_FILE,
      errors: 1,
    },
    {
      code: `import styled from '@emotion/styled';\nconst Root = styled.div({});`,
      filename: COMPONENT_FILE,
      errors: 1,
    },
    {
      code: `import styled from '@emotion/styled';\nconst Root = styled('div')({});`,
      filename: COMPONENT_FILE,
      errors: 1,
    },
    {
      code: `import * as Styles from '@mui/material/styles';\nconst Root = Styles.styled('div')({});`,
      filename: COMPONENT_FILE,
      errors: 1,
    },
  ],
});

ruleTester.run('no-color-literals', noColorLiterals, {
  valid: [
    { code: '<Box sx={{ color: T.ink }} />', filename: COMPONENT_FILE },
    { code: '<a href="#main-content">Skip</a>', filename: COMPONENT_FILE },
    { code: "export const T = { ink: 'oklch(0.22 0.02 260)', hexInk: '#1c2230' };", filename: THEME_FILE },
    { code: "const label = 'Issue #123';", filename: COMPONENT_FILE },
  ],
  invalid: [
    { code: "<Box sx={{ color: '#fff' }} />", filename: COMPONENT_FILE, errors: 1 },
    { code: 'const Root = styled(Box)({ border: `1px solid #e0e3e9` });', filename: STYLED_FILE, errors: 1 },
    { code: '<Box color="rgb(0, 0, 0)" />', filename: COMPONENT_FILE, errors: 1 },
    { code: "const accent = 'oklch(0.5 0.1 200)';", filename: HELPERS_FILE, errors: 1 },
  ],
});
