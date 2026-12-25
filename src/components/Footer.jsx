import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import resume from '../assets/MUBARAK OYEWOLE_Full Stack Engineer.pdf';
import revealOnView from '../lib/revealOnView';
import { social, whatsapp } from '../site';

const abujaTime = () => new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' }).format(new Date());

const Footer = () => {
  const [time, setTime] = useState(abujaTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(abujaTime()), 15000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <ul>
            <li><Link to="/projects">Work</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/tools">Tools</Link></li>
            {social.map(({ label, href }) => (
              <li key={label}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
            ))}
            <li><a href={resume} download>Résumé</a></li>
          </ul>
          <button type="button" onClick={() => window.scrollTo(0, 0)}><ArrowUp size={18} aria-hidden />Back to top</button>
        </div>
        <p className="signature" aria-hidden ref={revealOnView}>
          {[...'tobıııııııı.'].map((letter, i) => (
            <span key={i} style={{ '--i': i }}>{letter}{letter === 'ı' && <i />}</span>
          ))}
        </p>
        <div className="footer-end">
          <p>© {new Date().getFullYear()} Mubarak Tobi Oyewole</p>
          <p className="footer-open"><a href={whatsapp()} target="_blank" rel="noopener noreferrer">Available for freelance work</a></p>
          <p>It’s {time} in Abuja</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
