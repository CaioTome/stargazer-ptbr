import sanitize from 'sanitize-html';

const JOURNAL_ALLOWED_TAGS = [
  'p',
  'div',
  'br',
  'hr',
  'blockquote',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'strike',
  'del',
  'ul',
  'ol',
  'li',
  'img',
];

const STYLE_TAG_MAP = ['p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

const ALLOWED_TEXT_ALIGN = {
  'text-align': [/^(left|right|center|justify)$/],
};

/**
 * Strips external inline styles (color, background, font-family, font-size, etc.)
 * from pasted or saved journal HTML while preserving structural formatting and images.
 */
export function normalizeJournalHtml(rawHtml: string): string {
  if (!rawHtml) return '';

  const allowedAttributes: Record<string, string[]> = {
    img: ['src', 'class', 'alt'],
  };
  const allowedStyles: Record<string, Record<string, RegExp[]>> = {};
  for (const tag of STYLE_TAG_MAP) {
    allowedAttributes[tag] = ['style'];
    allowedStyles[tag] = ALLOWED_TEXT_ALIGN;
  }

  return sanitize(rawHtml, {
    allowedTags: JOURNAL_ALLOWED_TAGS,
    allowedAttributes,
    allowedClasses: {
      img: ['journal-img', 'float-left', 'float-right'],
    },
    allowedSchemesByTag: {
      img: ['data', 'http', 'https'],
    },
    allowedStyles,
    transformTags: {
      font: () => ({ tagName: 'span', attribs: {} }),
      span: (_tagName, attribs) => {
        const style = attribs.style || '';
        if (/font-weight\s*:\s*(bold|[6-9]00)/i.test(style)) {
          return { tagName: 'strong', attribs: {} };
        }
        if (/font-style\s*:\s*italic/i.test(style)) {
          return { tagName: 'em', attribs: {} };
        }
        return { tagName: 'span', attribs: {} };
      },
    },
  });
}
