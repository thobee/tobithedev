/** Use as a ref. Holds an element's entrance until it is on screen, then plays it once. */
const revealOnView = (element) => {
  if (!element) return undefined;
  element.classList.add('waiting');
  const watcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    element.classList.replace('waiting', 'arrived');
    watcher.disconnect();
  }, { threshold: 0.25 });
  watcher.observe(element);
  return () => watcher.disconnect();
};

export default revealOnView;
