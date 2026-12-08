// Rich text (product descriptions, category text, content pages) is stored as a small, safe subset of HTML:
// only the tags below survive, links and photos keep only safe addresses, and every other attribute is dropped.
// Imported WordPress content and anything typed in the admin panel both pass through here before saving.
const ALLOWED = new Set(['p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'a', 'img', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'hr']);
const DROP_WITH_CONTENT = /<(script|style|svg|noscript|form|button|select|textarea|iframe|object|template|head)\b[\s\S]*?<\/\1\s*>/gi;
const SAFE_URL = /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', rarr: '→' };

export function decodeEntities(text) {
  return String(text ?? '')
    .replace(/&#(\d+);/g, (m, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (m, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

const escapeAttribute = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function attribute(attributes, name) {
  const match = attributes.match(new RegExp(String.raw`\s${name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))`, 'i'));
  return match ? decodeEntities(match[1] ?? match[2] ?? match[3] ?? '').trim() : null;
}

// rewriteUrl lets the WordPress import point links and photos at their new addresses.
export function cleanHtml(html, { rewriteUrl = url => url } = {}) {
  if (html == null) return null;
  let out = String(html).replace(/<!--[\s\S]*?-->/g, '').replace(DROP_WITH_CONTENT, '');
  out = out.replace(/<\/?([a-z][a-z0-9]*)\b([^>]*)>/gi, (tag, rawName, attributes) => {
    const name = rawName.toLowerCase();
    if (!ALLOWED.has(name)) return ['div', 'section', 'article', 'figure', 'figcaption'].includes(name) ? '\n' : '';
    if (tag.startsWith('</')) return `</${name}>`;
    if (name === 'a') {
      const href = attribute(attributes, 'href');
      return href && SAFE_URL.test(href) ? `<a href="${escapeAttribute(rewriteUrl(href))}">` : '<a>';
    }
    if (name === 'img') {
      const src = attribute(attributes, 'src');
      if (!src || !SAFE_URL.test(src)) return '';
      const alt = attribute(attributes, 'alt') ?? '';
      return `<img src="${escapeAttribute(rewriteUrl(src))}" alt="${escapeAttribute(alt)}">`;
    }
    return `<${name}>`;
  });
  return out
    .replace(/<(p|li|h[1-6]|strong|b|em|i|u)>\s*(&nbsp;|\u00a0|\s)*<\/\1>/gi, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

// Plain text with blank lines (as WordPress category descriptions are) turned into paragraphs.
export function textToHtml(text) {
  if (!text) return null;
  if (/<[a-z][\s\S]*>/i.test(text)) return cleanHtml(text);
  const escape = value => value.replace(/&(?![a-z]+;|#\d+;)/gi, '&amp;').replace(/</g, '&lt;');
  return String(text).split(/\r?\n\s*\r?\n/).map(part => `<p>${escape(part.trim()).replace(/\r?\n/g, '<br>')}</p>`).filter(p => p !== '<p></p>').join('\n');
}
