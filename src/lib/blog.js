/* Small helpers shared by the blog list and the article page. */

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* Gives every h2/h3 block a unique id, so the table of contents and the page agree. */
export function withHeadingIds(content) {
  const seen = new Map();
  return content.map((block) => {
    if (block.type !== 'h2' && block.type !== 'h3') return block;
    const base = slugify(block.text) || 'section';
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return { ...block, id: count ? `${base}-${count + 1}` : base };
  });
}

/* Table of contents = the article's main (h2) sections, in order. Sub-headings
   keep their own links but stay out of the list so it fits beside the article. */
export function getToc(content) {
  return content
    .filter((b) => b.type === 'h2')
    .map((b) => ({ id: b.id, text: b.text, level: 2 }));
}

/* Removes the **bold** marks, for places that need plain text. */
export function stripMarks(text) {
  return text.replace(/\*\*/g, '');
}

/* Questions and answers from a "Common questions…" section: every h3 in it is a
   question and the paragraphs under it are the answer. Feeds Google's FAQ data. */
export function getFaq(content) {
  const faq = [];
  let inFaq = false;
  let current = null;
  content.forEach((b) => {
    if (b.type === 'h2') {
      inFaq = /^common questions/i.test(b.text);
      current = null;
    } else if (inFaq && b.type === 'h3') {
      current = { question: b.text, answer: [] };
      faq.push(current);
    } else if (inFaq && current && b.type === 'p') {
      current.answer.push(stripMarks(b.text));
    }
  });
  return faq.filter((f) => f.answer.length).map((f) => ({ question: f.question, answer: f.answer.join(' ') }));
}

/* About 200 words a minute, never less than 1. */
export function readMinutes(content) {
  const words = content
    .map((b) => stripMarks(b.items ? b.items.join(' ') : b.text || ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function initials(name) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
