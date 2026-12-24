import projects from '../content/projects.json';

export { projects };
export const SITE_URL = 'https://tobithedev.vercel.app';
export const EMAIL = 'oyestobi@gmail.com';
export const PHONE = '+234 810 287 7413';

export const whatsapp = (message = "Hi Tobi, I'd like to talk about a project.") =>
  `https://wa.me/2348102877413?text=${encodeURIComponent(message)}`;

export const social = [
  { label: 'GitHub', href: 'https://github.com/thobee' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mubarak-oyewole-529b6a191/' },
  { label: 'X', href: 'https://x.com/tobithedev_' },
];
