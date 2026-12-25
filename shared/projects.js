// Rules for a project. Used by the admin page (before sending) and the server (before saving).

export const STATUSES = ['Live', 'In development', 'Private testing', 'Client work', 'Concept'];

const LIMITS = {
  title: 80, tagline: 140, year: 12, link: 300, cover: 200,
  problem: 2000, built: 3000, journey: 8000, outcome: 1000,
};
export const IMAGE_PATH = /^\/(?:projects|blog)\/[a-z0-9-]+\.(webp|jpg)$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const COLOR = /^#[0-9a-f]{6}$/i;

export function slugify(title) {
  return title
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 60).replace(/-+$/, '');
}

export function emptyProject() {
  return {
    slug: '', title: '', tagline: '', status: 'Live', year: String(new Date().getFullYear()),
    link: '', color: '#dcb07a', cover: '', gallery: [], featured: false,
    problem: '', built: '', journey: '', outcome: '', stack: [],
  };
}

function isWebAddress(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Returns { project, errors }. `errors` maps a field name to a message for the person editing. */
export function checkProject(input) {
  const errors = {};
  const project = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof input?.[field] === 'string' ? input[field].replace(/\r\n/g, '\n').trim() : '';
    if (value.length > max) errors[field] = `Keep this under ${max} characters.`;
    project[field] = value;
  }
  if (!project.title) errors.title = 'Give the project a name.';
  if (!project.tagline) errors.tagline = 'Say what it is in one line.';
  if (project.link && !isWebAddress(project.link)) errors.link = 'Use a full address that starts with https://';
  if (!project.cover) errors.cover = 'Add a main picture.';
  else if (!IMAGE_PATH.test(project.cover)) errors.cover = 'That picture could not be used. Upload it again.';

  project.slug = typeof input?.slug === 'string' ? input.slug : '';
  if (!SLUG.test(project.slug)) errors.title ??= 'Use at least one letter or number in the name.';

  project.status = input?.status;
  if (!STATUSES.includes(project.status)) errors.status = 'Pick a status.';
  project.color = input?.color;
  if (typeof project.color !== 'string' || !COLOR.test(project.color)) errors.color = 'Pick a colour.';

  project.featured = input?.featured === true;
  const list = (value) => (Array.isArray(value) ? value : []);
  project.gallery = list(input?.gallery);
  if (project.gallery.length > 8 || project.gallery.some((p) => typeof p !== 'string' || !IMAGE_PATH.test(p))) {
    errors.gallery = 'Use up to 8 uploaded pictures.';
  }
  project.stack = list(input?.stack).filter((s) => typeof s === 'string').map((s) => s.trim()).filter(Boolean);
  if (project.stack.length > 12 || project.stack.some((s) => s.length > 40)) errors.stack = 'Use up to 12 short names.';

  return { project, errors };
}

/** Checks the whole list. Throws an Error with a readable message when something is wrong. */
export function checkProjects(input) {
  if (!Array.isArray(input) || input.length > 100) throw new Error('The project list is not valid.');
  if (input.length === 0) throw new Error('Keep at least one project on your site.');
  const seen = new Set();
  return input.map((item) => {
    const { project, errors } = checkProject(item);
    const [first] = Object.values(errors);
    if (first) throw new Error(`${project.title || 'Untitled project'}: ${first}`);
    if (seen.has(project.slug)) throw new Error(`Two projects share the name "${project.title}".`);
    seen.add(project.slug);
    return project;
  });
}
