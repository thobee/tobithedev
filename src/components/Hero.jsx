import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import tobi from '../assets/tobi.webp';
import useProjects from '../lib/useProjects';
import { whatsapp } from '../site';
import ProjectTicker from './ProjectTicker';

const columns = [0, 1, 2, 3];
const rows = [0, 1, 2];

/** One colour, a drawn grid, and Tobi standing in front of his name. Each part arrives once, in order. */
const Hero = () => {
  const { projects } = useProjects();
  const latest = projects.find((p) => p.featured) ?? projects[0];
  return (
    <>
      <section className="hero">
        <div className="hero-grid" aria-hidden>
          {columns.map((x) => <i key={x} className="line-down" style={{ '--x': x }} />)}
          {rows.map((y) => <i key={y} className="line-across" style={{ '--y': y }} />)}
          {rows.flatMap((y) => columns.map((x) => <i key={`${x}${y}`} className="cross" style={{ '--x': x, '--y': y }} />))}
        </div>
        <p className="hero-name" aria-hidden>
          {[...'TOBI'].map((letter, i) => <span key={letter} style={{ '--i': i }}>{letter}</span>)}
        </p>
        <img className="hero-tobi" src={tobi} alt="Illustrated portrait of Tobi in a tan cap" width="1422" height="1608" fetchPriority="high" />

        <div className="hero-words">
          <p className="hero-open">Available for freelance work</p>
          <h1>
            <span className="rise"><span>I build the app</span></span>{' '}
            <span className="rise"><span>your business runs on</span></span>
          </h1>
        </div>
        <p className="hero-lead">
          I’m Tobi, a freelance full-stack developer in Abuja. I handle the payments,
          the logins, the admin and the pages your customers see.
        </p>
        {latest && (
          <Link className="hero-work" to={`/projects/${latest.slug}`}>
            <img src={latest.cover} alt="" width="1600" height="1000" />
            <span><strong>{latest.title}</strong>{latest.status}</span>
          </Link>
        )}
        <a className="hero-talk" href={whatsapp()} target="_blank" rel="noopener noreferrer">
          <img src={tobi} alt="" width="1422" height="1608" />
          <span>Let’s talk<strong>Message me on WhatsApp</strong></span>
          <span className="hero-arrow"><ArrowUpRight size={22} aria-hidden /></span>
        </a>
      </section>
      <ProjectTicker projects={projects} />
    </>
  );
};

export default Hero;
