import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PostList, { PostFacts } from '../components/PostList';
import WhatsAppLink from '../components/WhatsAppLink';
import usePageMeta from '../lib/usePageMeta';
import useProjects from '../lib/useProjects';
import NotFound from './NotFound';

// A post opened straight from a search result arrives inside the page, so it shows without another request.
const sent = JSON.parse(document.getElementById('page-data')?.textContent ?? 'null')?.post;

const Article = ({ post }) => {
  usePageMeta(`${post.title} | tobithedev`, post.description);
  const { projects, posts } = useProjects();
  const project = projects.find((p) => p.slug === post.project);
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article className="post">
      <header className="wrap post-top">
        <Link className="post-back" to="/blog">All posts</Link>
        <h1>{post.title}</h1>
        <p className="lead">{post.description}</p>
        <PostFacts post={post} />
        {post.cover && <img src={post.cover} alt="" width="1600" height="1000" />}
      </header>
      {/* Made by shared/markdown.js, which turns any typed HTML into plain text. */}
      <div className="wrap prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      <div className="wrap">
        <aside className="post-offer">
          <h2>Need something like this built?</h2>
          <p>I’m Tobi, a freelance developer in Abuja. Tell me what your business needs and I’ll tell you how I’d build it.</p>
          <div className="case-end">
            <WhatsAppLink message={`Hi Tobi, I read “${post.title}” and I'd like to talk about a project.`}>Message me on WhatsApp</WhatsAppLink>
            {project && <Link className="button button-quiet" to={`/projects/${project.slug}`}>See how I built {project.title}</Link>}
          </div>
        </aside>
        {others.length > 0 && (
          <section className="post-more">
            <h2>Read next</h2>
            <PostList posts={others} heading="h3" />
          </section>
        )}
      </div>
    </article>
  );
};

const Post = () => {
  const { slug } = useParams();
  const [loaded, setLoaded] = useState(null); // { slug, post }, where a null post means there is none
  const post = sent?.slug === slug ? sent : loaded?.slug === slug ? loaded.post : undefined;

  useEffect(() => {
    if (sent?.slug === slug) return undefined;
    let current = true;
    fetch(`/api/posts/${encodeURIComponent(slug)}`)
      .then((response) => (response.ok ? response.json() : { post: null }))
      .catch(() => ({ post: null }))
      .then((data) => current && setLoaded({ slug, post: data.post }));
    return () => { current = false; };
  }, [slug]);

  if (post) return <Article key={slug} post={post} />;
  return post === null ? <NotFound /> : <div className="page-top" style={{ minHeight: '100vh' }} />;
};

export default Post;
