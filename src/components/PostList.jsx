import { Link } from 'react-router-dom';
import { readableDate } from '../../shared/blog';

export const PostFacts = ({ post }) => (
  <p className="post-facts"><time dateTime={post.published}>{readableDate(post.published)}</time>, {post.minutes} min read</p>
);

const PostList = ({ posts, heading = 'h2' }) => {
  const Heading = heading;
  return (
  <ul className="posts">
    {posts.map((post) => (
      <li key={post.slug}>
        <Link className="post-card" to={`/blog/${post.slug}`}>
          <Heading>{post.title}</Heading>
          <p>{post.description}</p>
          <PostFacts post={post} />
        </Link>
      </li>
    ))}
  </ul>
  );
};

export default PostList;
