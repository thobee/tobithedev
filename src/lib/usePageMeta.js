import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL } from '../site';

function setMeta(attr, name, content) {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function usePageMeta(title, description, { hidden = false } = {}) {
  const { pathname } = useLocation();
  useEffect(() => {
    const url = SITE_URL + pathname;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', hidden ? 'noindex' : 'index, follow, max-image-preview:large');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }, [title, description, hidden, pathname]);
}
