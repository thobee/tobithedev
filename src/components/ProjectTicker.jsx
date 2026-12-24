import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { inkFor } from '../lib/ink';

const files = import.meta.glob('../assets/icons/*.webp', { eager: true, import: 'default' });
const iconFor = (slug) => files[`../assets/icons/${slug}.webp`];

const Items = ({ projects, copy }) => (
  <ul aria-hidden={copy || undefined} aria-label={copy ? undefined : 'Products I’ve built'}>
    {projects.map((p, i) => (
      <li key={p.slug} style={{ '--i': i }}>
        <Link to={`/projects/${p.slug}`} tabIndex={copy ? -1 : undefined}>
          {iconFor(p.slug)
            ? <img src={iconFor(p.slug)} alt="" width="56" height="56" />
            : <span className={`letter ink-${inkFor(p.color)}`} style={{ background: p.color }} aria-hidden>{p.title[0]}</span>}
          {p.title}
        </Link>
      </li>
    ))}
  </ul>
);

/** Every project drifting past on a wave. The list is drawn twice so the loop has no seam. */
const ProjectTicker = ({ projects }) => {
  const [paused, setPaused] = useState(false);
  return (
    <div className={paused ? 'ticker paused' : 'ticker'}>
      <div className="ticker-view">
        <div className="ticker-track">
          <Items projects={projects} />
          <Items projects={projects} copy />
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play the moving list' : 'Pause the moving list'}>
        {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
      </button>
    </div>
  );
};

export default ProjectTicker;
