import { Link } from 'react-router-dom';
import portrait from '../assets/portrait.webp';
import WhatsAppLink from './WhatsAppLink';

const Header = () => (
  <header className="header wrap">
    <div className="header-pill">
      <Link to="/" className="brand">
        <img src={portrait} alt="" width="36" height="41" />
        tobithedev
      </Link>
      <nav aria-label="Main">
        <Link to="/projects">Work</Link>
        <Link to="/tools">Tools</Link>
        <Link to="/#story">Story</Link>
        <WhatsAppLink className="button button-small"><span>WhatsApp</span></WhatsAppLink>
      </nav>
    </div>
  </header>
);

export default Header;
