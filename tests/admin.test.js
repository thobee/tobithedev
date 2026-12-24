import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createAdmin } from '../server/admin.js';
import { sessionCookie } from '../server/auth.js';
import { checkProjects, slugify } from '../shared/projects.js';
import { fakeGithub } from './fake-github.js';

const content = JSON.parse(readFileSync(new URL('../content/projects.json', import.meta.url)));
const env = { ADMIN_PASSWORD: 'correct horse battery', GITHUB_TOKEN: 'test-token' };
const site = 'https://site.test';
const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(20)]).toString('base64');

function setup(settings = env) {
  const github = fakeGithub(content);
  return { github, admin: createAdmin(settings, { fetcher: github.fetch, delay: 0 }) };
}
function request(method, { body, cookie, origin = site } = {}) {
  const headers = { host: 'site.test' };
  if (origin) headers.origin = origin;
  if (cookie) headers.cookie = cookie;
  return new Request(`${site}/api/admin/x`, { method, headers, body: body && JSON.stringify(body) });
}
const cookie = () => sessionCookie(env).split(';')[0];

test('the published content passes its own rules', () => {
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
});

test('sign-in needs the right password and sets a protected cookie', async () => {
  const { admin } = setup();
  assert.equal((await admin.session.POST(request('POST', { body: { password: 'nope' } }))).status, 401);
  assert.equal((await admin.session.POST(request('POST', { body: {} }))).status, 401);
  const good = await admin.session.POST(request('POST', { body: { password: env.ADMIN_PASSWORD } }));
  assert.equal(good.status, 200);
  const set = good.headers.get('set-cookie');
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict']) assert.ok(set.includes(flag));
  assert.equal((await admin.projects.GET(request('GET', { cookie: set.split(';')[0] }))).status, 200);
});

test('a missing or short password keeps the admin closed', async () => {
  for (const settings of [{}, { ...env, ADMIN_PASSWORD: 'short' }]) {
    const { admin } = setup(settings);
    assert.equal((await admin.session.POST(request('POST', { body: { password: settings.ADMIN_PASSWORD } }))).status, 503);
    assert.equal((await admin.projects.GET(request('GET', { cookie: cookie() }))).status, 401);
  }
});

test('forged, expired and old-password cookies do not work', async () => {
  const { admin } = setup();
  const future = Math.floor(Date.now() / 1000) + 9999;
  const expired = sessionCookie(env, Date.now() - 1000 * 60 * 60 * 24 * 8).split(';')[0];
  const oldPassword = sessionCookie({ ...env, ADMIN_PASSWORD: 'another password' }).split(';')[0];
  for (const c of [`tobi_admin=${future}.forged`, expired, oldPassword, undefined]) {
    assert.equal((await admin.projects.GET(request('GET', { cookie: c }))).status, 401);
    assert.equal((await admin.projects.PUT(request('PUT', { cookie: c, body: {} }))).status, 401);
  }
});

test('writes from another website are refused', async () => {
  const { admin, github } = setup();
  for (const origin of ['https://evil.test', null]) {
    assert.equal((await admin.projects.PUT(request('PUT', { cookie: cookie(), origin, body: {} }))).status, 403);
  }
  assert.equal(github.log.length, 0);
});

test('publishing saves the list and pictures in one commit', async () => {
  const { admin, github } = setup();
  const { version } = await (await admin.projects.GET(request('GET', { cookie: cookie() }))).json();
  const added = { ...content[0], slug: 'new-one', title: 'New one', cover: '/projects/new-one-1.webp' };
  const before = github.head;
  const response = await admin.projects.PUT(request('PUT', {
    cookie: cookie(), body: { version, projects: [added, ...content], images: [{ path: added.cover, data: webp }] },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(github.commits[github.head].parents, [before]);
  assert.equal(github.blobs[github.files()['public/projects/new-one-1.webp']], webp);
  const saved = JSON.parse(Buffer.from(github.blobs[github.files()['content/projects.json']], 'base64'));
  assert.equal(saved[0].slug, 'new-one');
  assert.equal(saved.length, content.length + 1);

  const again = (await response.json()).version;
  assert.equal((await admin.projects.PUT(request('PUT', { cookie: cookie(), body: { version: again, projects: content } }))).status, 200);
});

test('a stale page cannot overwrite newer work', async () => {
  const { admin, github } = setup();
  const before = github.head;
  const response = await admin.projects.PUT(request('PUT', { cookie: cookie(), body: { version: 'old', projects: content } }));
  assert.equal(response.status, 409);
  assert.equal(github.head, before);
});

test('files that are not pictures, or sit outside the folder, are refused', async () => {
  const { admin, github } = setup();
  const html = Buffer.from('<script>').toString('base64');
  for (const image of [{ path: '/projects/a.webp', data: html }, { path: '/../api/x.webp', data: webp }, { path: '/projects/a.svg', data: html }, null]) {
    const response = await admin.projects.PUT(request('PUT', { cookie: cookie(), body: { version: 'x', projects: content, images: [image] } }));
    assert.equal(response.status, 400);
  }
  assert.equal(github.log.length, 0);
});
