import { toHtml } from '../shared/markdown.js';
import { checkPost, minutesFor } from '../shared/posts.js';

const read = (row) => ({ ...JSON.parse(row.post), published: row.published, updated: row.updated, version: row.version });

/** Every post for the admin page, drafts included, last changed first. */
export async function allPosts(db) {
  const { results } = await db.prepare('SELECT * FROM posts ORDER BY updated DESC').all();
  return results.map(read);
}

/** What visitors see in lists: published posts, newest first, without the text. */
export async function publishedPosts(db) {
  const { results } = await db.prepare('SELECT * FROM posts WHERE draft = 0 ORDER BY published DESC').all();
  return results.map(read).map(({ slug, title, description, cover, body, published, updated }) =>
    ({ slug, title, description, cover, published, updated, minutes: minutesFor(body) }));
}

/** One published post with its text ready to show, or null. */
export async function publishedPost(db, slug) {
  const row = await db.prepare('SELECT * FROM posts WHERE slug = ?1 AND draft = 0').bind(slug).first();
  if (!row) return null;
  const { title, description, cover, body, project, published, updated } = read(row);
  return { slug, title, description, cover, project, published, updated, minutes: minutesFor(body), html: toHtml(body) };
}

/** Saves one post. Returns { post } or { status, error }. */
export async function savePost(db, input) {
  const { post, errors } = checkPost(input.post);
  const [problem] = Object.values(errors);
  if (problem) return { status: 400, error: problem };
  const now = new Date().toISOString();
  const values = [post.slug, JSON.stringify(post), post.draft ? 1 : 0, now];
  // The first publish sets the date, and later edits keep it.
  const saved = input.version
    ? await db.prepare(`
        UPDATE posts SET post = ?2, draft = ?3, updated = ?4, version = version + 1,
          published = COALESCE(published, CASE WHEN ?3 = 0 THEN ?4 END)
        WHERE slug = ?1 AND version = ?5`).bind(...values, Number(input.version) || -1).run()
    : await db.prepare(`
        INSERT OR IGNORE INTO posts (slug, post, draft, updated, published, version)
        VALUES (?1, ?2, ?3, ?4, CASE WHEN ?3 = 0 THEN ?4 END, 1)`).bind(...values).run();
  if (saved.meta.changes !== 1) {
    return { status: 409, error: input.version ? 'This post was changed somewhere else. Reload this page, then make your change again.' : 'Another post already uses this web address. Change it and save again.' };
  }
  return { post: read(await db.prepare('SELECT * FROM posts WHERE slug = ?1').bind(post.slug).first()) };
}

export async function removePost(db, slug) {
  await db.prepare('DELETE FROM posts WHERE slug = ?1').bind(slug ?? '').run();
}
