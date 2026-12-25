import { ExternalLink } from 'lucide-react';
import portrait from '../assets/portrait.webp';

const TopBar = ({ section, onSection, onSignOut }) => (
  <header className="bar">
    <span className="bar-name"><img src={portrait} alt="" width="40" height="40" /><span>tobithedev</span></span>
    <nav aria-label="Admin">
      {['Projects', 'Blog'].map((name) => (
        <button key={name} type="button" aria-current={name === section ? 'page' : undefined} onClick={() => { onSection(name); window.scrollTo(0, 0); }}>{name}</button>
      ))}
    </nav>
    <a href="/" target="_blank" rel="noopener" aria-label="View site"><span>View site</span> <ExternalLink size={16} aria-hidden /></a>
    <button type="button" onClick={onSignOut}>Sign out</button>
  </header>
);

export default TopBar;
