import { useState } from 'react';
import { Link } from 'react-router-dom';
import { inkFor } from '../lib/ink';

const Shots = ({ project }) => {
  const second = project.gallery.at(-1);
  const [isPhone, setIsPhone] = useState(false);
  return (
    <div className={`shots ${second ? (isPhone ? 'with-phone' : 'with-screen') : ''}`}>
      <img src={project.cover} alt={`${project.title} on screen`} width="1600" height="1000" loading="lazy" />
      {second && (
        <img src={second} alt="" loading="lazy" onLoad={(e) => setIsPhone(e.target.naturalHeight > e.target.naturalWidth)} />
      )}
    </div>
  );
};

/** A full-colour stage for each project. On large screens they stack as you scroll. */
export const ProjectStack = ({ projects }) => (
  <div className="stack">
    {projects.map((project, i) => (
      <Link key={project.slug} to={`/projects/${project.slug}`} className={`stage ink-${inkFor(project.color)}`} style={{ '--panel': project.color, '--i': i }}>
        <h3>{project.title}</h3>
        <p className="stage-status">{project.status}, {project.year}</p>
        <div className="stage-text">
          <p>{project.tagline}</p>
          <ul>{project.built.split('\n').filter(Boolean).slice(0, 2).map((line) => <li key={line}>{line}</li>)}</ul>
          <span className="stage-more">Read the story</span>
        </div>
        <Shots project={project} />
      </Link>
    ))}
  </div>
);

/** The rest of the work as a list. Pointing at a row fills it with the project's colour. */
export const ProjectList = ({ projects }) => (
  <ul className="rows">
    {projects.map((project) => (
      <li key={project.slug}>
        <Link to={`/projects/${project.slug}`} className={`row on-${inkFor(project.color)}`} style={{ '--panel': project.color }}>
          <strong>{project.title}</strong>
          <span className="row-text">
            {project.tagline}
            <small>{project.status}, {project.year}</small>
          </span>
          <img src={project.cover} alt="" width="1600" height="1000" loading="lazy" />
        </Link>
      </li>
    ))}
  </ul>
);
