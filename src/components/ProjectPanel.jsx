import { Link } from 'react-router-dom';
import { inkFor } from '../lib/ink';

/** A large project card in the product's own colour. */
export const ProjectPanel = ({ project }) => (
  <Link to={`/projects/${project.slug}`} className={`panel ink-${inkFor(project.color)}`} style={{ '--panel': project.color }}>
    <div className="panel-text">
      <h3>{project.title}</h3>
      <p className="panel-line">{project.tagline}</p>
      <p className="panel-status">{project.status}, {project.year}</p>
      <span className="panel-more">Read the story</span>
    </div>
    <div className="panel-shot">
      <img src={project.cover} alt={`${project.title} on screen`} width="1600" height="1000" loading="lazy" />
    </div>
  </Link>
);

/** A compact row for the rest of the work. */
export const ProjectRow = ({ project }) => (
  <li>
    <Link to={`/projects/${project.slug}`} className="row">
      <img src={project.cover} alt="" width="1600" height="1000" loading="lazy" style={{ background: project.color }} />
      <span className="row-text">
        <strong>{project.title}</strong>
        <span>{project.tagline}</span>
      </span>
      <span className="row-status">{project.status}, {project.year}</span>
    </Link>
  </li>
);
