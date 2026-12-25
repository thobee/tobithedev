import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkProjects, slugify } from '../shared/projects.js';
import { sha256, signIn } from '../worker/auth.js';
import worker from '../worker/index.js';
import { fakeCloudflare } from './fake-cloudflare.js';

const content = JSON.parse(readFileSync(new URL('../content/projects.json', import.meta.url)));
const site = 'https://tobithedev.vercel.app';
const key = 'a'.repeat(64);
const salt = 'b'.repeat(32);
const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(20)]);

function call(env, method, path, { body, cookie, origin = site } = {}) {
  const headers = { host: 'tobithedev.test.workers.dev' };
  if (origin) headers.origin = origin;
  if (cookie) headers.cookie = cookie;
  const raw = body instanceof Uint8Array ? body : body && JSON.stringify(body);
  return worker.fetch(new Request(`https://tobithedev.test.workers.dev${path}`, { method, headers, body: raw }), env);
}
async function addSetupCode(env, code, expires = Date.now() / 1000 + 999) {
  const value = JSON.stringify({ hash: await sha256(code), expires });
  await env.DB.prepare("INSERT OR REPLACE INTO settings (name, value) VALUES ('setup', ?1)").bind(value).run();
}
async function ready() {
  const env = fakeCloudflare();
  await addSetupCode(env, 'code');
  const response = await call(env, 'POST', '/api/admin/password', { body: { code: 'code', key, salt } });
  assert.equal(response.status, 200);
  return { env, cookie: response.headers.get('set-cookie').split(';')[0], set: response.headers.get('set-cookie') };
}

test('the starting content passes its own rules', () => {
  assert.deepEqual(checkProjects(content), content);
});

test('a name becomes a clean web address', () => {
  assert.equal(slugify('  Café & Bar: Ìlú! '), 'cafe-bar-ilu');
});

test('unsafe or incomplete projects are refused', () => {
  const bad = (change) => () => checkProjects([{ ...content[0], ...change }]);
  assert.throws(bad({ link: 'javascript:alert(1)' }), /https/);
  assert.throws(bad({ cover: '/projects/../../x.webp' }), /picture/);
  assert.throws(bad({ slug: '../x' }), /letter/);
  assert.throws(bad({ title: '' }), /name/);
  assert.throws(() => checkProjects([content[0], content[0]]), /share/);
  assert.throws(() => checkProjects([]), /at least one/);
});

test('a setup link sets the password once, with a protected cookie', async () => {
  const { env, cookie, set } = await ready();
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict']) assert.ok(set.includes(flag));
  assert.equal((await call(env, 'GET', '/api/admin/projects', { cookie })).status, 200);
  const again = await call(env, 'POST', '/api/admin/password', { body: { code: 'code', key: 'c'.repeat(64), salt } });
  assert.equal(again.status, 403);
  assert.deepEqual(await (await call(env, 'GET', '/api/admin/session')).json(), { salt, signedIn: false });
  assert.ok(!env.sqlite.prepare("SELECT value FROM settings WHERE name = 'password'").get().value.includes(key));
});

test('a wrong or expired setup link does nothing', async () => {
  const env = fakeCloudflare();
  const send = (code) => call(env, 'POST', '/api/admin/password', { body: { code, key, salt } });
  assert.equal((await send('code')).status, 403);
  await addSetupCode(env, 'code', 1);
  assert.equal((await send('code')).status, 403);
  await addSetupCode(env, 'code');
  for (const code of ['other', undefined, 5]) assert.equal((await send(code)).status, 403);
  assert.equal((await (await call(env, 'GET', '/api/admin/session')).json()).salt, null);
});

test('a new setup link replaces the password and signs other browsers out', async () => {
  const { env, cookie } = await ready();
  await addSetupCode(env, 'second');
  await call(env, 'POST', '/api/admin/password', { body: { code: 'second', key: 'd'.repeat(64), salt } });
  assert.equal((await call(env, 'GET', '/api/admin/projects', { cookie })).status, 401);
  assert.equal((await call(env, 'POST', '/api/admin/session', { body: { key } })).status, 401);
  assert.equal((await call(env, 'POST', '/api/admin/session', { body: { key: 'd'.repeat(64) } })).status, 200);
});

test('signing in needs the right password, and guessing is slowed down', async () => {
  const { env } = await ready();
  for (const body of [{ key: 'c'.repeat(64) }, {}, { key: 5 }]) {
    assert.equal((await call(env, 'POST', '/api/admin/session', { body })).status, 401);
  }
  for (let i = 0; i < 8; i += 1) await call(env, 'POST', '/api/admin/session', { body: {} });
  assert.equal((await call(env, 'POST', '/api/admin/session', { body: { key } })).status, 429);
  assert.ok((await signIn(env.DB, { key }, Date.now() + 61_000)).cookie);
});

test('signed-out, forged and expired cookies do not work', async () => {
  const { env, cookie } = await ready();
  env.sqlite.exec('UPDATE sessions SET expires = 1');
  for (const c of [undefined, `tobi_admin=${'0'.repeat(64)}`, 'tobi_admin=x', cookie]) {
    for (const [method, path] of [['GET', 'projects'], ['PUT', 'projects'], ['PUT', 'pictures?path=/projects/a.webp']]) {
      assert.equal((await call(env, method, `/api/admin/${path}`, { cookie: c, body: method === 'PUT' ? {} : undefined })).status, 401);
    }
  }
  const second = await ready();
  await call(second.env, 'DELETE', '/api/admin/session', { cookie: second.cookie });
  assert.equal((await call(second.env, 'GET', '/api/admin/projects', { cookie: second.cookie })).status, 401);
});

test('writes from another website are refused', async () => {
  const { env, cookie } = await ready();
  for (const origin of ['https://evil.test', 'null', null]) {
    assert.equal((await call(env, 'PUT', '/api/admin/projects', { cookie, origin, body: { version: 0, projects: content } })).status, 403);
  }
  assert.equal(env.sqlite.prepare('SELECT COUNT(*) AS n FROM versions').get().n, 0);
});

test('publishing shows on the public site at once, and keeps the older version', async () => {
  const { env, cookie } = await ready();
  assert.deepEqual(await (await call(env, 'GET', '/api/projects')).json(), { projects: content, version: 0, posts: [] });
  const path = '/projects/new-one-1.webp';
  assert.equal((await call(env, 'PUT', `/api/admin/pictures?path=${path}`, { cookie, body: webp })).status, 200);
  const added = { ...content[0], slug: 'new-one', title: 'New one', cover: path };
  const put = (version, projects) => call(env, 'PUT', '/api/admin/projects', { cookie, body: { version, projects } });
  assert.equal((await put(0, [added, ...content])).status, 200);
  const live = await (await call(env, 'GET', '/api/projects')).json();
  assert.equal(live.projects[0].slug, 'new-one');
  assert.equal(live.version, 1);
  assert.match(await (await call(env, 'GET', '/sitemap.xml')).text(), /tobithedev\.vercel\.app\/projects\/new-one</);
  const picture = await call(env, 'GET', path);
  assert.equal(picture.headers.get('content-type'), 'image/webp');
  assert.deepEqual(Buffer.from(await picture.arrayBuffer()), webp);

  for (const stale of [0, undefined, '1']) assert.equal((await put(stale, content)).status, 409);
  assert.equal((await put(1, content)).status, 200);
  assert.equal(env.sqlite.prepare('SELECT COUNT(*) AS n FROM versions').get().n, 2);
});

test('files that are not pictures, or sit outside the folder, are refused', async () => {
  const { env, cookie } = await ready();
  const html = Buffer.from('<script>alert(1)</script>');
  for (const [path, body] of [['/projects/a.webp', html], ['/projects/a.jpg', webp], ['/../x.webp', webp], ['/projects/a.svg', html], ['/projects/b.webp', Buffer.concat([webp, Buffer.alloc(1_600_000)])]]) {
    const { status } = await call(env, 'PUT', `/api/admin/pictures?path=${path}`, { cookie, body });
    assert.ok(status === 400 || status === 413);
  }
  assert.equal(env.pictures.size, 0);
  assert.equal((await call(env, 'GET', '/projects/missing.webp')).status, 404);
});

const post = { title: 'A <b>first</b> post', slug: 'a-first-post', description: 'What it is about', body: '# Hello\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1)) and [good](https://a.test)\n\n![A shop](/blog/shop-1.webp)', cover: '', project: 'oyacode', draft: true };
const shell = '<head><!--page--><title>Home</title><!--/page--></head><body><div id="root"></div></body>';

test('a post stays hidden as a draft, then shows everywhere once published', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(shell));
  const { env, cookie } = await ready();
  const put = (version, change = {}) => call(env, 'PUT', '/api/admin/posts', { cookie, body: { version, post: { ...post, ...change } } });
  assert.equal((await put()).status, 200);
  for (const path of ['/api/posts/a-first-post', '/blog/a-first-post']) assert.equal((await call(env, 'GET', path)).status, 404);
  assert.deepEqual((await (await call(env, 'GET', '/api/projects')).json()).posts, []);
  assert.doesNotMatch(await (await call(env, 'GET', '/sitemap.xml')).text(), /a-first-post/);

  assert.equal((await put(1, { draft: false })).status, 200);
  const [listed] = (await (await call(env, 'GET', '/api/projects')).json()).posts;
  assert.equal(listed.slug, 'a-first-post');
  assert.equal(listed.body, undefined);
  assert.match(await (await call(env, 'GET', '/sitemap.xml')).text(), /blog\/a-first-post<\/loc><lastmod>/);

  const page = await call(env, 'GET', '/blog/a-first-post');
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.match(html, /<title>A &lt;b&gt;first&lt;\/b&gt; post \| tobithedev<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/tobithedev\.vercel\.app\/blog\/a-first-post"/);
  assert.match(html, /"@type":"BlogPosting"/);
  assert.match(html, /<h2>Hello<\/h2>/);
  assert.match(html, /<img src="\/blog\/shop-1\.webp" alt="A shop"/);
  assert.doesNotMatch(html, /<script>alert|javascript:|<title>Home/);

  const first = listed.published;
  assert.equal((await put(2, { draft: false, title: 'Changed' })).status, 200);
  assert.equal((await (await call(env, 'GET', '/api/posts/a-first-post')).json()).post.published, first);
  assert.equal((await put(2, { draft: false })).status, 409);
  assert.equal((await put()).status, 409);
  await call(env, 'DELETE', '/api/admin/posts?slug=a-first-post', { cookie });
  assert.equal((await call(env, 'GET', '/blog/a-first-post')).status, 404);
});

test('posts are private to the owner, and unfinished ones cannot be published', async () => {
  const { env, cookie } = await ready();
  for (const [method, path] of [['GET', 'posts'], ['PUT', 'posts'], ['DELETE', 'posts?slug=x']]) {
    assert.equal((await call(env, method, `/api/admin/${path}`, { body: method === 'PUT' ? { post } : undefined })).status, 401);
  }
  for (const change of [{ title: '' }, { slug: '../x' }, { cover: 'https://a.test/x.webp' }, { draft: false, body: '' }, { draft: false, description: '' }, { draft: false, body: '![Describe this picture](/blog/a.webp)' }]) {
    assert.equal((await call(env, 'PUT', '/api/admin/posts', { cookie, body: { post: { ...post, ...change } } })).status, 400);
  }
});

test('each project page gives search engines its own title and address', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response(shell));
  const env = fakeCloudflare();
  const html = await (await call(env, 'GET', '/projects/oyacode')).text();
  assert.match(html, /<title>OyaCode: /);
  assert.match(html, /canonical" href="https:\/\/tobithedev\.vercel\.app\/projects\/oyacode"/);
  for (const path of ['/projects', '/tools', '/blog', '/blog/']) assert.equal((await call(env, 'GET', path)).status, 200);
  assert.equal((await call(env, 'GET', '/projects/nothing')).status, 404);
});
