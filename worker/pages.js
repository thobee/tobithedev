import { BLOG, readableDate } from '../shared/blog.js';
import { escapeHtml as e } from '../shared/markdown.js';

// Search engines and link previews read a page before any of its code runs. So the pages that should be found are
// sent with their own title, description and address, and blog pages with all their words. React then takes over.

const OWNER = 'Mubarak Tobi Oyewole';

function describe(page, host) {
  const site = `https://${host}`;
  const url = site + page.path;
  const image = site + (page.image || '/og-image.png');
  const tags = [
    `<title>${e(page.title)}</title>`,
    `<meta name="description" content="${e(page.description)}">`,
    `<meta name="robots" content="${page.status === 404 ? 'noindex' : 'index, follow, max-image-preview:large, max-snippet:-1'}">`,
    `<link rel="canonical" href="${e(url)}">`,
    ...[['og:type', page.article ? 'article' : 'website'], ['og:url', url], ['og:title', page.title], ['og:description', page.description], ['og:image', image]]
      .map(([name, value]) => `<meta property="${name}" content="${e(value)}">`),
    ...[['twitter:title', page.title], ['twitter:description', page.description], ['twitter:image', image]]
      .map(([name, value]) => `<meta name="${name}" content="${e(value)}">`),
  ];
  if (page.article) {
    const { title, description, published, updated } = page.article;
    const person = { '@type': 'Person', '@id': `${site}/#person`, name: OWNER, url: `${site}/` };
    tags.push(`<meta property="article:published_time" content="${published}">`, script('application/ld+json', '', {
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description, image,
      datePublished: published, dateModified: updated, author: person, publisher: person, mainEntityOfPage: url,
    }));
  }
  return tags.join('\n    ');
}

const script = (type, id, data) => `<script type="${type}"${id && ` id="${id}"`}>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// These match Header.jsx, Blog.jsx and Post.jsx, so nothing jumps when React takes over.
const menu = `<header class="header wrap"><div class="header-pill"><a class="brand" href="/">tobithedev</a><nav aria-label="Main">${
  [['Work', '/projects'], ['Blog', '/blog'], ['Tools', '/tools']].map(([label, to]) => `<a href="${to}">${label}</a>`).join('')}</nav></div></header>`;
const facts = (post) => `<p class="post-facts"><time datetime="${post.published}">${readableDate(post.published)}</time>, ${post.minutes} min read</p>`;

const postBody = (post) => `<article class="post"><header class="wrap post-top"><a class="post-back" href="/blog">All posts</a><h1>${e(post.title)}</h1><p class="lead">${e(post.description)}</p>${facts(post)}${
  post.cover ? `<img src="${e(post.cover)}" alt="" width="1600" height="1000">` : ''}</header><div class="wrap prose">${post.html}</div></article>`;
const listBody = (posts) => `<div class="wrap section page-top"><h1>${BLOG.heading}</h1><p class="lead">${BLOG.lead}</p><ul class="posts">${
  posts.map((post) => `<li><a class="post-card${post.cover ? ' has-cover' : ''}" href="/blog/${post.slug}">${
    post.cover ? `<img src="${e(post.cover)}" alt="" width="1600" height="900">` : ''}<h2>${e(post.title)}</h2><p>${e(post.description)}</p>${facts(post)}</a></li>`).join('')}</ul></div>`;

export const pageFor = {
  tools: {
    path: '/tools', title: 'Tools and tech stack | Tobi Oyewole, freelance full-stack developer',
    description: 'The tools I build with, from React and Next.js to Node.js, MongoDB and PostgreSQL, what each one does for your project, and where I’ve used it.',
  },
  blog: (posts) => ({
    path: '/blog', title: BLOG.title, description: BLOG.lead, body: listBody(posts),
  }),
  post: (post) => ({
    path: `/blog/${post.slug}`, title: `${post.title} | tobithedev`, description: post.description, image: post.cover, article: post, body: postBody(post), data: { post },
  }),
  projects: (projects) => ({
    path: '/projects', title: 'Work by Tobi Oyewole, freelance full-stack developer | tobithedev',
    description: `The problem, the build and the result behind ${projects.slice(0, 4).map((p) => p.title).join(', ')} and more.`,
  }),
  project: (project) => ({
    path: `/projects/${project.slug}`, title: `${project.title}: ${project.tagline} | tobithedev`,
    description: project.problem.slice(0, 155) || project.tagline, image: project.cover,
  }),
  missing: (path) => ({ path, status: 404, title: 'Page not found | tobithedev', description: 'This page does not exist.' }),
};

/** Puts a page into the site's own index.html. */
export async function render(page, env) {
  const shell = await fetch(`https://${env.SITE_HOST}/index.html`);
  if (!shell.ok) throw new Error(`The site answered ${shell.status}`);
  let html = (await shell.text()).replace(/<!--page-->[\s\S]*<!--\/page-->/, () => describe(page, env.SITE_HOST));
  const body = page.body ? `${menu}<main id="main">${page.body}</main>` : '';
  html = html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>${page.data ? script('application/json', 'page-data', page.data) : ''}`);
  return new Response(html, {
    status: page.status ?? 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' },
  });
}
