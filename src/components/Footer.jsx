import { Link } from 'react-router-dom';
import resume from '../assets/MUBARAK OYEWOLE_Full Stack Engineer.pdf';
import { social } from '../site';

const Footer = () => (
  <footer className="footer">
    <div className="wrap">
      <ul>
        <li><Link to="/projects">Work</Link></li>
        <li><Link to="/tools">Tools</Link></li>
        {social.map(({ label, href }) => (
          <li key={label}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
        ))}
        <li><a href={resume} download>Résumé</a></li>
      </ul>
      <p className="signature" aria-hidden>tobiiiiiiii.</p>
      <p>© {new Date().getFullYear()} Mubarak Tobi Oyewole, Abuja</p>
    </div>
  </footer>
);

export default Footer;
