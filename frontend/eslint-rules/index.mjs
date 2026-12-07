import maxSxProperties from './max-sx-properties.mjs';
import noColorLiterals from './no-color-literals.mjs';
import noStyleAttribute from './no-style-attribute.mjs';
import noSystemProps from './no-system-props.mjs';
import styledInStyledFile from './styled-in-styled-file.mjs';
import typesInTypesFile from './types-in-types-file.mjs';

export default {
  meta: { name: 'apihub' },
  rules: {
    'max-sx-properties': maxSxProperties,
    'no-color-literals': noColorLiterals,
    'no-style-attribute': noStyleAttribute,
    'no-system-props': noSystemProps,
    'styled-in-styled-file': styledInStyledFile,
    'types-in-types-file': typesInTypesFile,
  },
};
