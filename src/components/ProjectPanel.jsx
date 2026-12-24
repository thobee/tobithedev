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

/** Smaller tiles for the rest of the work. */
export const ProjectTiles = ({ projects }) => (
  <ul className="tiles">
    {projects.map((project) => (
      <li key={project.slug}>
        <Link to={`/projects/${project.slug}`} className="tile">
          <span className="tile-shot"><img src={project.cover} alt="" width="1600" height="1000" loading="lazy" /></span>
          <strong>{project.title}</strong>
          <span>{project.tagline}</span>
        </Link>
      </li>
    ))}
  </ul>
);
