import { createHash } from 'node:crypto';

/** An in-memory stand-in for the parts of the GitHub API that the admin uses. */
export function fakeGithub(initial) {
  const sha = (v) => createHash('sha1').update(v).digest('hex');
  const blobs = {}, trees = {}, commits = {};
  const put = (store, value) => { const id = sha(JSON.stringify(value) + Object.keys(store).length); store[id] = value; return id; };
  const file = put(blobs, Buffer.from(JSON.stringify(initial)).toString('base64'));
  const state = { head: put(commits, { tree: put(trees, { 'content/projects.json': file }) }), blobs, trees, commits, log: [] };
  state.files = () => trees[commits[state.head].tree];
  state.fetch = async (url, { method = 'GET', body } = {}) => {
    const path = new URL(url).pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');
    const data = body && JSON.parse(body);
    state.log.push(`${method} ${path}`);
    const ok = (json) => Response.json(json);
    if (path.startsWith('/contents/')) {
      const ref = new URL(url).searchParams.get('ref');
      const id = trees[(commits[ref] ?? commits[state.head]).tree][path.slice(10)];
      return ok({ content: blobs[id], sha: id });
    }
    if (method === 'GET' && path.startsWith('/git/ref/')) return ok({ object: { sha: state.head } });
    if (method === 'GET' && path.startsWith('/git/commits/')) return ok({ tree: { sha: commits[path.split('/').pop()].tree } });
    if (path === '/git/blobs') return ok({ sha: put(blobs, data.content) });
    if (path === '/git/trees') {
      const next = { ...trees[data.base_tree] };
      for (const t of data.tree) next[t.path] = t.sha ?? put(blobs, Buffer.from(t.content).toString('base64'));
      return ok({ sha: put(trees, next) });
    }
    if (path === '/git/commits') return ok({ sha: put(commits, { tree: data.tree, parents: data.parents }) });
    if (method === 'PATCH') {
      if (commits[data.sha].parents[0] !== state.head) return Response.json({}, { status: 422 });
      state.head = data.sha;
      return ok({});
    }
    return Response.json({}, { status: 404 });
  };
  return state;
}
