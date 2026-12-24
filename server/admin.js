import { checkProjects } from '../shared/projects.js';
import { clearedCookie, isConfigured, isSameOrigin, isSignedIn, passwordMatches, sessionCookie } from './auth.js';
import { ConflictError, createStore } from './github.js';

const IMAGE_PATH = /^\/projects\/[a-z0-9-]+\.(webp|jpg)$/;
const MAX_IMAGE = 1_500_000;
const WRONG_PASSWORD_DELAY = 1000;

const reply = (status, body, headers = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const body = (request) => request.json().catch(() => ({}));

function checkImages(input) {
  if (!Array.isArray(input) || input.length > 20) throw new Error('Too many pictures at once.');
  return input.map((image) => {
    const bytes = Buffer.from(typeof image?.data === 'string' ? image.data : '', 'base64');
    const isWebp = bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP';
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const type = typeof image?.path === 'string' && image.path.match(IMAGE_PATH)?.[1];
    if (!(type === 'webp' && isWebp) && !(type === 'jpg' && isJpeg)) throw new Error('One of the pictures is not valid.');
    if (bytes.length > MAX_IMAGE) throw new Error('One of the pictures is too large.');
    return { path: image.path, data: bytes.toString('base64') };
  });
}

export function createAdmin(env, { fetcher = fetch, delay = WRONG_PASSWORD_DELAY } = {}) {
  const store = createStore(env, fetcher);

  return {
    session: {
      GET: async (request) => reply(200, { configured: isConfigured(env), signedIn: isSignedIn(request, env) }),

      async POST(request) {
        if (!isSameOrigin(request)) return reply(403, { error: 'Open the admin page on your own site and try again.' });
        if (!isConfigured(env)) return reply(503, { error: 'The admin page is not set up yet.' });
        const { password } = await body(request);
        if (!passwordMatches(password, env)) {
          await wait(delay);
          return reply(401, { error: 'That password is not right.' });
        }
        return reply(200, { signedIn: true }, { 'set-cookie': sessionCookie(env) });
      },

      async DELETE(request) {
        if (!isSameOrigin(request)) return reply(403, { error: 'Not allowed.' });
        return reply(200, { signedIn: false }, { 'set-cookie': clearedCookie });
      },
    },

    projects: {
      async GET(request) {
        if (!isSignedIn(request, env)) return reply(401, { error: 'Sign in again.' });
        try {
          return reply(200, await store.read());
        } catch (error) {
          console.error(error.message);
          return reply(502, { error: 'Could not read your projects from GitHub. Check that the GitHub token is still valid.' });
        }
      },

      async PUT(request) {
        if (!isSameOrigin(request)) return reply(403, { error: 'Not allowed.' });
        if (!isSignedIn(request, env)) return reply(401, { error: 'You were signed out. Sign in again.' });
        const input = await body(request);
        let projects, images;
        try {
          projects = checkProjects(input.projects);
          images = checkImages(input.images ?? []);
        } catch (error) {
          return reply(400, { error: error.message });
        }
        try {
          return reply(200, { projects, version: await store.publish({ projects, images, version: input.version }) });
        } catch (error) {
          if (error instanceof ConflictError) {
            return reply(409, { error: 'Your projects were changed somewhere else. Reload this page, then make your change again.' });
          }
          console.error(error.message);
          return reply(502, { error: 'GitHub did not accept the change. Nothing was published. Try again in a minute.' });
        }
      },
    },
  };
}
