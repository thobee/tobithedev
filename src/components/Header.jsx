import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import portrait from '../assets/portrait.webp';
import WhatsAppLink from './WhatsAppLink';

const links = [
  ['Work', '/projects', 'work'],
  ['Services', '/#services', 'services'],
  ['Story', '/#story', 'story'],
  ['Blog', '/blog'],
  ['Tools', '/tools'],
];

/** The part of the home page on screen, so the menu can show where you are. */
const useSection = (pathname) => {
  const [section, setSection] = useState(null);
  useEffect(() => {
    if (pathname !== '/') return undefined;
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => {
        setSection((now) => (isIntersecting ? target.id : now === target.id ? null : now));
      }),
      { rootMargin: '-40% 0px -60% 0px' },
    );
    document.querySelectorAll('main section[id]').forEach((el) => watcher.observe(el));
    return () => { watcher.disconnect(); setSection(null); };
  }, [pathname]);
  return section;
};

const Header = () => {
  const { pathname } = useLocation();
  const section = useSection(pathname);
  const nav = useRef(null);
  const [pointed, setPointed] = useState(null);
  const [marker, setMarker] = useState(null);
  const here = links.findIndex(([, to, id]) => (pathname === '/' ? id && id === section : pathname.startsWith(to)));
  const shown = pointed ?? here;

  // One marker slides between the links instead of each link lighting up on its own
  useEffect(() => {
    const place = () => {
      const link = nav.current.children[shown + 1];
      setMarker(shown >= 0 && link.offsetWidth ? { left: link.offsetLeft, width: link.offsetWidth } : null);
    };
    place();
    document.fonts?.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [shown]);

  return (
    <header className="header wrap">
      <div className="header-pill">
        <Link to="/" className="brand">
          <img src={portrait} alt="" width="36" height="41" />
          tobithedev
        </Link>
        <nav aria-label="Main" ref={nav} onPointerLeave={() => setPointed(null)}>
          <span className="marker" aria-hidden style={marker ? { width: marker.width, translate: `${marker.left}px` } : { opacity: 0 }} />
          {links.map(([label, to], i) => (
            <Link
              key={label}
              to={to}
              className={{ Services: 'nav-wide', Story: 'nav-mid' }[label]}
              aria-current={i === here ? (pathname === '/' ? 'true' : 'page') : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setPointed(i)}
            >
              {label}
            </Link>
          ))}
          <WhatsAppLink className="button button-small"><span>WhatsApp</span></WhatsAppLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
