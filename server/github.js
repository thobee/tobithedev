// Saves content to the site's own GitHub repository. Each publish is one commit, and Vercel rebuilds from it.

export const CONTENT_PATH = 'content/projects.json';

export class ConflictError extends Error {}

export function createStore(env, fetcher = fetch) {
  const base = `${env.GITHUB_API_URL ?? 'https://api.github.com'}/repos/${env.GITHUB_REPO || 'thobee/tobithedev'}`;
  // A preview site saves to its own branch, and the live site to main.
  const branch = env.GITHUB_BRANCH || env.VERCEL_GIT_COMMIT_REF || 'main';

  async function call(method, path, body) {
    const response = await fetcher(`${base}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'user-agent': 'portfolio-admin',
      },
      body: body && JSON.stringify(body),
    });
    if (!response.ok) {
      const error = new Error(`GitHub ${method} ${path.split('?')[0]} answered ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  async function read(ref = branch) {
    const file = await call('GET', `/contents/${CONTENT_PATH}?ref=${encodeURIComponent(ref)}`);
    return { projects: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')), version: file.sha };
  }

  async function publish({ projects, images, version }) {
    const ref = `/git/refs/heads/${branch}`;
    const head = (await call('GET', ref.replace('/refs/', '/ref/'))).object.sha;
    if ((await read(head)).version !== version) throw new ConflictError();

    const baseTree = (await call('GET', `/git/commits/${head}`)).tree.sha;
    const tree = [{ path: CONTENT_PATH, mode: '100644', type: 'blob', content: `${JSON.stringify(projects, null, 2)}\n` }];
    for (const image of images) {
      const blob = await call('POST', '/git/blobs', { content: image.data, encoding: 'base64' });
      tree.push({ path: `public${image.path}`, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const newTree = await call('POST', '/git/trees', { base_tree: baseTree, tree });
    const commit = await call('POST', '/git/commits', {
      message: 'Update projects from the admin page', tree: newTree.sha, parents: [head],
    });
    try {
      await call('PATCH', ref, { sha: commit.sha, force: false });
    } catch (error) {
      if (error.status === 422) throw new ConflictError();
      throw error;
    }
    return (await read(commit.sha)).version;
  }

  return { read, publish };
}
