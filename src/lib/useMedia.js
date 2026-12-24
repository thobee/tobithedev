import { useSyncExternalStore } from 'react';

/** Whether a media query matches, kept up to date as the window changes. */
const useMedia = (query) => useSyncExternalStore(
  (changed) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', changed);
    return () => media.removeEventListener('change', changed);
  },
  () => window.matchMedia(query).matches,
);

export default useMedia;
