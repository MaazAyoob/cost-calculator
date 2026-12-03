// ==============================================================================
// CLIENT-SIDE DEFENSE-IN-DEPTH BLOG HTML SANITIZER & FORMATTING HELPERS
// ==============================================================================

const DANGEROUS_TAGS = [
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

export function isSafeArticleUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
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

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function sanitizeArticleHtml(dirtyHtml: string): string {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';
  let html = dirtyHtml.replace(/<!--[\s\S]*?-->/g, '');

  for (const tag of DANGEROUS_TAGS) {
    html = html.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi'), '');
    html = html.replace(new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi'), '');
  }

  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (fullMatch, rawTagName: string, rawAttrs: string) => {
    const tag = rawTagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (fullMatch.startsWith('</')) {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    const cleanAttrs: string[] = [];
    const attrRegex = /([a-zA-Z0-9:-]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(rawAttrs)) !== null) {
      const attrName = match[1].toLowerCase();
      const attrVal = match[2] ?? match[3] ?? match[4] ?? '';
      if (attrName.startsWith('on') || attrName === 'style' || attrName === 'srcdoc' || attrName === 'formaction') {
        continue;
      }

      if (tag === 'a') {
        if (attrName === 'href' && isSafeArticleUrl(attrVal)) {
          cleanAttrs.push(`href="${escapeAttr(attrVal.trim())}"`);
        } else if (attrName === 'title' && attrVal) {
          cleanAttrs.push(`title="${escapeAttr(attrVal.trim())}"`);
        } else if (attrName === 'target' && attrVal === '_blank') {
          cleanAttrs.push('target="_blank"');
        }
      } else if (tag === 'img') {
        if (attrName === 'src' && isSafeArticleUrl(attrVal)) {
          cleanAttrs.push(`src="${escapeAttr(attrVal.trim())}"`);
        } else if (attrName === 'alt') {
          cleanAttrs.push(`alt="${escapeAttr(attrVal.trim())}"`);
        } else if (attrName === 'title' && attrVal) {
          cleanAttrs.push(`title="${escapeAttr(attrVal.trim())}"`);
        }
      } else if (attrName === 'class') {
        const safeClass = attrVal.replace(/[^a-zA-Z0-9_\-\s]/g, '').trim();
        if (safeClass) cleanAttrs.push(`class="${escapeAttr(safeClass)}"`);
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

export function slugifyBlogInput(input: string): string {
  return String(input || '')
    .toLowerCase()
    .replace(/×/g, 'x')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function estimateReadingMinutes(html: string): number {
  const text = String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return 1;
  const words = text.split(' ').length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatBlogDate(dateIso?: string | null): string {
  if (!dateIso) return 'Unpublished';
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
