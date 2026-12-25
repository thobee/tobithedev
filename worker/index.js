import firstProjects from '../content/projects.json' with { type: 'json' };
import { checkProjects, IMAGE_PATH } from '../shared/projects.js';
import { clearedCookie, endSession, isSameOrigin, isSignedIn, passwordSalt, setPassword, signIn } from './auth.js';
import { pageFor, render } from './pages.js';
import { allPosts, publishedPost, publishedPosts, removePost, savePost } from './posts.js';

// The back end for the portfolio, on Cloudflare. Projects and posts live in D1 (env.DB) and pictures in KV (env.PICTURES).
// The site sends it /api/*, /sitemap.xml, /projects/*, /blog/* and /tools, except files it holds itself. See vercel.json.

const MAX_IMAGE = 1_500_000;
const TYPES = { webp: 'image/webp', jpg: 'image/jpeg' };

const reply = (status, body, headers = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const fail = ({ status, error }) => reply(status, { error });
const body = async (request) => (await request.json().catch(() => null)) ?? {};

/** The newest list. Before the first publish, that is the one this code was deployed with. */
async function readProjects(db) {
  const row = await db.prepare('SELECT id, projects FROM versions ORDER BY id DESC LIMIT 1').first();
  return row ? { projects: JSON.parse(row.projects), version: row.id } : { projects: firstProjects, version: 0 };
}

async function sitemap(env) {
  const [{ projects }, posts] = await Promise.all([readProjects(env.DB), publishedPosts(env.DB)]);
  const urls = [
    ...['/', '/projects', '/tools', '/blog', ...projects.map((p) => `/projects/${p.slug}`)].map((path) => [path]),
    ...posts.map((p) => [`/blog/${p.slug}`, p.updated]),
  ].map(([path, changed]) => `  <url><loc>https://${env.SITE_HOST}${path}</loc>${changed ? `<lastmod>${changed}</lastmod>` : ''}</url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml' } },
  );
}

/** A page of the site, ready for search engines. */
async function page(path, env) {
  const [, section, slug] = path.split('/');
  if (section === 'blog') {
    if (!slug) return render(pageFor.blog(await publishedPosts(env.DB)), env);
    const post = await publishedPost(env.DB, slug);
    return render(post ? pageFor.post(post) : pageFor.missing(path), env);
  }
  if (section === 'tools') return render(pageFor.tools, env);
  const { projects } = await readProjects(env.DB);
  if (!slug) return render(pageFor.projects(projects), env);
  const project = projects.find((p) => p.slug === slug);
  return render(project ? pageFor.project(project) : pageFor.missing(path), env);
}

async function picture(path, env) {
  const type = path.match(IMAGE_PATH)?.[1];
  const file = type && await env.PICTURES.get(path, 'stream');
  if (!file) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  return new Response(file, {
    headers: { 'content-type': TYPES[type], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
  });
}

async function savePicture(request, env, url) {
  const path = url.searchParams.get('path') ?? '';
  const type = path.match(IMAGE_PATH)?.[1];
  if (!type) return reply(400, { error: 'One of the pictures is not valid.' });
  if (Number(request.headers.get('content-length')) > MAX_IMAGE) return reply(413, { error: 'One of the pictures is too large.' });
  const data = await request.arrayBuffer();
  if (data.byteLength > MAX_IMAGE) return reply(413, { error: 'One of the pictures is too large.' });
  const start = new Uint8Array(data.slice(0, 12));
  const text = String.fromCharCode(...start);
  const isWebp = text.startsWith('RIFF') && text.slice(8) === 'WEBP';
  const isJpeg = start[0] === 0xff && start[1] === 0xd8 && start[2] === 0xff;
  if (!(type === 'webp' ? isWebp : isJpeg)) return reply(400, { error: 'One of the pictures is not valid.' });
  await env.PICTURES.put(path, data);
  return reply(200, { path });
}

async function publish(request, env) {
  const input = await body(request);
  let projects;
  try {
    projects = checkProjects(input.projects);
  } catch (error) {
    return reply(400, { error: error.message });
  }
  // One statement, so two open tabs can never overwrite each other.
  const saved = await env.DB.prepare(`
    INSERT INTO versions (id, projects)
    SELECT ?1 + 1, ?2 WHERE (SELECT COALESCE(MAX(id), 0) FROM versions) = ?1`)
    .bind(Number.isInteger(input.version) ? input.version : -1, JSON.stringify(projects)).run();
  if (saved.meta.changes !== 1) {
    return reply(409, { error: 'Your projects were changed somewhere else. Reload this page, then make your change again.' });
  }
  return reply(200, { projects, version: input.version + 1 });
}

async function admin(request, env, url) {
  const route = `${request.method} ${url.pathname.slice('/api/admin/'.length)}`;
  if (request.method !== 'GET' && !isSameOrigin(request, env)) {
    return reply(403, { error: 'Open the admin page on your own site and try again.' });
  }
  if (route === 'GET session') {
    return reply(200, { salt: await passwordSalt(env.DB), signedIn: await isSignedIn(request, env.DB) });
  }
  if (route === 'POST session' || route === 'POST password') {
    const result = await (route === 'POST session' ? signIn : setPassword)(env.DB, await body(request));
    return result.cookie ? reply(200, { signedIn: true }, { 'set-cookie': result.cookie }) : fail(result);
  }
  if (route === 'DELETE session') {
    await endSession(request, env.DB);
    return reply(200, { signedIn: false }, { 'set-cookie': clearedCookie });
  }
  if (!(await isSignedIn(request, env.DB))) return reply(401, { error: 'You were signed out. Reload this page and sign in again.' });
  if (route === 'GET projects') return reply(200, await readProjects(env.DB));
  if (route === 'PUT projects') return publish(request, env);
  if (route === 'GET posts') return reply(200, { posts: await allPosts(env.DB) });
  if (route === 'PUT posts') {
    const result = await savePost(env.DB, await body(request));
    return result.post ? reply(200, result) : fail(result);
  }
  if (route === 'DELETE posts') {
    await removePost(env.DB, url.searchParams.get('slug'));
    return reply(200, {});
  }
  if (route === 'PUT pictures') return savePicture(request, env, url);
  return reply(404, { error: 'Not found.' });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/admin/')) return await admin(request, env, url);
      if (request.method !== 'GET' && request.method !== 'HEAD') return reply(405, { error: 'Not allowed.' });
      if (url.pathname === '/api/projects') {
        const [list, posts] = await Promise.all([readProjects(env.DB), publishedPosts(env.DB)]);
        return reply(200, { ...list, posts });
      }
      if (url.pathname.startsWith('/api/posts/')) {
        const post = await publishedPost(env.DB, url.pathname.slice('/api/posts/'.length));
        return post ? reply(200, { post }) : reply(404, { error: 'Not found.' });
      }
      if (url.pathname === '/sitemap.xml') return await sitemap(env);
      if (/^\/(tools|(projects|blog)(\/[^/.]+)?)\/?$/.test(url.pathname)) return await page(url.pathname.replace(/\/$/, ''), env);
      return await picture(url.pathname, env);
    } catch (error) {
      console.error(error);
      return reply(500, { error: 'Something went wrong. Nothing was changed. Try again in a minute.' });
    }
  },
};
