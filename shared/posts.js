import { Marked } from 'marked';
import { IMAGE_PATH } from './projects.js';

// Rules for a blog post, and how its text becomes a page. Used by the admin page and the server.

const LIMITS = { title: 110, description: 200, cover: 200, body: 40000, project: 60 };
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const PICTURE_HINT = 'Describe this picture';

export const emptyPost = () => ({ slug: '', title: '', description: '', cover: '', body: '', project: '', draft: true });

/** Returns { post, errors }. `errors` maps a field name to a message for the person writing. */
export function checkPost(input) {
  const errors = {};
  const post = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof input?.[field] === 'string' ? input[field].replace(/\r\n/g, '\n').trim() : '';
    if (value.length > max) errors[field] = `Keep this under ${max} characters.`;
    post[field] = value;
  }
  post.draft = input?.draft !== false;
  post.slug = typeof input?.slug === 'string' ? input.slug : '';
  if (!SLUG.test(post.slug) || post.slug.length > 80) errors.slug = 'Use letters and numbers, with dashes between words.';
  if (!post.title) errors.title = 'Give the post a title.';
  if (post.cover && !IMAGE_PATH.test(post.cover)) errors.cover = 'That picture could not be used. Upload it again.';
  if (post.project && !SLUG.test(post.project)) errors.project = 'Pick a project from the list.';
  if (!post.draft) {
    if (!post.description) errors.description = 'Say what the reader will get. Google shows this under your title.';
    if (!post.body) errors.body = 'Write the post first.';
    else if (post.body.includes(`![${PICTURE_HINT}]`)) errors.body = `Replace “${PICTURE_HINT}” with what each picture shows.`;
  }
  return { post, errors };
}

export const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safeAddress = (href) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href) ? escapeHtml(href) : '#');

const markdown = new Marked({
  renderer: {
    html: ({ text }) => escapeHtml(text), // Typed HTML shows as text, so a post can never run code.
    heading({ tokens, depth }) {
      const level = Math.min(Math.max(depth, 2), 4); // The title is the page's only h1.
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    link({ href, tokens }) { return `<a href="${safeAddress(href)}">${this.parser.parseInline(tokens)}</a>`; },
    image: ({ href, text }) => `<img src="${safeAddress(href)}" alt="${escapeHtml(text)}" loading="lazy">`,
  },
});

export const toHtml = (body) => markdown.parse(body);
export const minutesFor = (body) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
