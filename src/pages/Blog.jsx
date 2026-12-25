import { BLOG } from '../../shared/blog';
import PostList from '../components/PostList';
import usePageMeta from '../lib/usePageMeta';
import useProjects from '../lib/useProjects';

const Blog = () => {
  const { posts, settled } = useProjects();
  usePageMeta(BLOG.title, BLOG.lead);
  return (
    <div className="wrap section page-top">
      <h1>{BLOG.heading}</h1>
      <p className="lead">{BLOG.lead}</p>
      {posts.length > 0 || !settled ? <PostList posts={posts} /> : <p>The first post is on its way.</p>}
    </div>
  );
};

export default Blog;
