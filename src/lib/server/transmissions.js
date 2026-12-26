// Loads the writing pieces in src/transmissions/*.md at build time.
//
// To publish a piece, add a file there. Its file name becomes the address
// (/transmissions/file-name) and it starts with a header block:
//
//   ---
//   title:     required
//   kind:      research · essay · poetry · fiction
//   date:      YYYY-MM-DD
//   author:    (optional) byline; ShadowAlzazel when left out
//   summary:   one sentence for the list, the card and link previews
//   excerpt:   (optional) short quote shown on the big card's screen
//   excerptBy: (optional) who said it
//   tags:      (optional) comma, separated
//   scope:     (optional) MFD page behind the big card: tacan · rwr · ag
//   featured:  (optional) true pins it to the big card; otherwise the newest piece gets it
//   ---
//
// Research, essays and fiction are Markdown. Mixed pieces can wrap parts in
// <div class="lines"> (verse; end each line with a backslash), <div class="notes">
// (margin notes), <p class="sign"> and <p class="mid">. Poetry is kept exactly as typed:
// every line break, blank line and indent is preserved.
import { Marked } from 'marked';

export const KINDS = ['research', 'essay', 'poetry', 'fiction'];

const files = import.meta.glob('/src/transmissions/*.md', { query: '?raw', import: 'default', eager: true });

const slugify = (s) => s.toLowerCase().replace(/<[^>]+>|&[^;]+;/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

const marked = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      return `<h${depth} id="${slugify(html)}">${html}</h${depth}>\n`;
    },
    link({ href, tokens }) {
      const away = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${href.replaceAll('"', '%22')}"${away}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
  hooks: {
    // wide tables scroll inside their own box on phones
    // and each verse line becomes its own block, so only wrapped text is indented
    postprocess: (html) => html
      .replaceAll('<table>', '<div class="table"><table>').replaceAll('</table>', '</table></div>')
      .replace(/<div class="lines">[\s\S]*?<\/div>/g, (verse) => verse.replace(/<p>([\s\S]*?)<\/p>/g, (_, p) =>
        `<p>${p.split(/<br\s*\/?>\n?/).map((l) => `<span>${l}</span>`).join('\n')}</p>`)),
  },
});

function parse(path, raw) {
  const slug = path.split('/').pop().replace(/\.md$/, '');
  const m = raw.replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${path}: missing the --- header block`);
  const meta = Object.fromEntries(
    m[1].split('\n').filter((l) => l.includes(':')).map((l) => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
  );
  for (const key of ['title', 'date', 'summary']) if (!meta[key]) throw new Error(`${path}: missing "${key}"`);
  if (!KINDS.includes(meta.kind)) throw new Error(`${path}: kind must be one of ${KINDS.join(', ')}`);

  const body = m[2].replace(/^\n+|\s+$/g, '');
  const words = body.split(/\s+/).length;
  return {
    slug,
    title: meta.title,
    kind: meta.kind,
    date: meta.date,
    author: meta.author ?? 'ShadowAlzazel',
    summary: meta.summary,
    excerpt: meta.excerpt ?? '',
    excerptBy: meta.excerptBy ?? '',
    tags: meta.tags ? meta.tags.split(',').map((t) => t.trim()) : [],
    scope: meta.scope ?? 'tacan',
    featured: meta.featured === 'true',
    minutes: Math.max(1, Math.round(words / 220)),
    body,
  };
}

const pieces = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => b.date.localeCompare(a.date));

/** Everything the homepage needs, newest first, without the full text. */
export const list = () => pieces.map(({ body, ...meta }) => meta);

/** One piece with its text: `html` for prose, `text` for poetry. */
export function get(slug) {
  const piece = pieces.find((p) => p.slug === slug);
  if (!piece) return null;
  const { body, ...meta } = piece;
  return meta.kind === 'poetry' ? { ...meta, text: body } : { ...meta, html: marked.parse(body) };
}
