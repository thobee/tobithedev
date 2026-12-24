import { useSyncExternalStore } from 'react';
import saved from '../../content/projects.json';

// The page draws at once from the copy saved in the code, then swaps in the newest list from the back end.
// If the back end cannot be reached, the saved copy simply stays.
let state = { projects: saved, settled: false };
const listeners = new Set();
const update = (next) => {
  state = { ...next, settled: true };
  listeners.forEach((listener) => listener());
};

fetch('/api/projects', { signal: AbortSignal.timeout(6000) })
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(response.status))))
  .then(({ projects }) => {
    const changed = JSON.stringify(projects) !== JSON.stringify(saved);
    update({ projects: changed ? projects : saved });
  })
  .catch(() => update({ projects: saved }));

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** { projects, settled }. `settled` is false until the back end has answered. */
export default function useProjects() {
  return useSyncExternalStore(subscribe, () => state);
}
