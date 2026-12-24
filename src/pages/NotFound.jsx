import { Link } from 'react-router-dom';
import usePageMeta from '../lib/usePageMeta';

const NotFound = () => {
  usePageMeta('Page not found | tobithedev', 'This page does not exist.', { hidden: true });
  return (
    <div className="wrap section page-top">
      <h1>That page isn’t here</h1>
      <p className="lead">It may have moved. You can still see every project.</p>
      <Link className="button" to="/projects">See the work</Link>
    </div>
  );
};

export default NotFound;
