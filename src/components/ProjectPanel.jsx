import { Link } from 'react-router-dom';

/** A tall card in a pastel of the product's colour. On large screens the cards stack as you scroll. */
export const ProjectStack = ({ projects }) => (
  <div className="stack">
    {projects.map((project, i) => (
      <Link key={project.slug} to={`/projects/${project.slug}`} className="card" style={{ '--panel': project.color, '--i': i }}>
        <div className="card-bar">
          <span>{project.year}</span>
          <span>{project.status}</span>
        </div>
        <h3>{project.title}</h3>
        <p className="card-line">{project.tagline}</p>
        <ul className="card-facts">
          {project.built.split('\n').filter(Boolean).slice(0, 2).map((line) => <li key={line}>{line}</li>)}
        </ul>
        <span className="card-more">Read the story</span>
        <img src={project.cover} alt={`${project.title} on screen`} width="1600" height="1000" loading="lazy" />
      </Link>
    ))}
  </div>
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
