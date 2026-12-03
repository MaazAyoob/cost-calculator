// ==============================================================================
// BLOG HTML SANITIZER & SLUG UTILITIES
// Defense-in-depth server-side rich-text sanitizer preventing XSS while preserving
// clean semantic editorial HTML formatting.
// ==============================================================================

const DANGEROUS_BLOCK_TAGS = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'applet',
  'form',
  'input',
  'textarea',
  'select',
  'button',
  'svg',
  'math',
  'noscript',
  'template',
];

const VOID_TAGS = new Set(['br', 'hr', 'img']);

const ALLOWED_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'code',
  'pre',
  'figure',
  'figcaption',
  'span',
  'div',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
]);

/**
 * Validates URLs allowed in href and src attributes.
 * Blocks javascript:, vbscript:, data:text/html, and control-character obfuscation.
 */
export function isSafeBlogUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  // Strip whitespace & control chars that browsers ignore when parsing schemes
  const normalized = rawUrl.replace(/[\u0000-\u0020]+/g, '').trim().toLowerCase();
  if (!normalized) return false;

  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('/') ||
    normalized.startsWith('#')
  ) {
    return true;
  }

  // Allow safe inline raster image data URIs if explicitly raster (never svg+xml)
  if (
    normalized.startsWith('data:image/png;base64,') ||
    normalized.startsWith('data:image/jpeg;base64,') ||
    normalized.startsWith('data:image/jpg;base64,') ||
    normalized.startsWith('data:image/webp;base64,')
  ) {
    return true;
  }

  return false;
}

function escapeAttribute(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Sanitizes rich-text HTML using a strict tag & attribute allowlist.
 * Removes executable elements, inline event handlers (on*), and unsafe URIs.
 */
export function sanitizeBlogHtml(dirtyHtml: string): string {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';

  let html = dirtyHtml;

  // 1. Remove HTML comments and CDATA blocks
  html = html.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Remove dangerous block tags including inner payload
  for (const tag of DANGEROUS_BLOCK_TAGS) {
    const pairedRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    html = html.replace(pairedRegex, '');
    html = html.replace(selfRegex, '');
  }

  // 3. Process remaining HTML tags through strict allowlist
  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (fullMatch, rawTagName: string, rawAttrs: string) => {
    const tag = rawTagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }

    const isClosing = fullMatch.startsWith('</');
    if (isClosing) {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    const cleanAttrs: string[] = [];
    // Parse attribute key="value" | key='value' | key=value
    const attrRegex = /([a-zA-Z0-9:-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(rawAttrs)) !== null) {
      const attrName = match[1].toLowerCase();
      const attrVal = match[2] ?? match[3] ?? match[4] ?? '';

      // Block ALL inline event handlers and unsafe attributes
      if (attrName.startsWith('on') || attrName === 'style' || attrName === 'srcdoc' || attrName === 'formaction') {
        continue;
      }

      if (tag === 'a') {
        if (attrName === 'href' && isSafeBlogUrl(attrVal)) {
          cleanAttrs.push(`href="${escapeAttribute(attrVal.trim())}"`);
        } else if (attrName === 'title' && attrVal) {
          cleanAttrs.push(`title="${escapeAttribute(attrVal.trim())}"`);
        } else if (attrName === 'target' && attrVal === '_blank') {
          cleanAttrs.push('target="_blank"');
        }
      } else if (tag === 'img') {
        if (attrName === 'src' && isSafeBlogUrl(attrVal)) {
          cleanAttrs.push(`src="${escapeAttribute(attrVal.trim())}"`);
        } else if (attrName === 'alt') {
          cleanAttrs.push(`alt="${escapeAttribute(attrVal.trim())}"`);
        } else if (attrName === 'title' && attrVal) {
          cleanAttrs.push(`title="${escapeAttribute(attrVal.trim())}"`);
        }
      } else if (attrName === 'class') {
        // Only permit harmless simple class tokens
        const safeClass = attrVal.replace(/[^a-zA-Z0-9_\-\s]/g, '').trim();
        if (safeClass) {
          cleanAttrs.push(`class="${escapeAttribute(safeClass)}"`);
        }
      }
    }

    if (tag === 'a' && cleanAttrs.some((a) => a.startsWith('target="_blank"'))) {
      cleanAttrs.push('rel="noopener noreferrer"');
    }

    const attrString = cleanAttrs.length > 0 ? ` ${cleanAttrs.join(' ')}` : '';
    return VOID_TAGS.has(tag) ? `<${tag}${attrString} />` : `<${tag}${attrString}>`;
  });

  return html.trim();
}

/**
 * Converts an arbitrary title or slug input into a clean URL-safe slug.
 */
export function slugifyBlogTitle(input: string): string {
  const cleaned = String(input || '')
    .toLowerCase()
    .replace(/×/g, 'x')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `article-${Date.now()}`;
}
