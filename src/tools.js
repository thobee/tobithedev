import { FlaskConical, Palette } from 'lucide-react';
import { DiPhotoshop } from 'react-icons/di';
import { FaAws } from 'react-icons/fa6';
import {
  SiBootstrap, SiCss, SiDocker, SiExpress, SiFigma, SiFirebase, SiFramer, SiGit, SiGithub,
  SiGooglecloud, SiGraphql, SiGreensock, SiHtml5, SiJavascript, SiMongodb, SiMysql, SiNextdotjs,
  SiNodedotjs, SiPostgresql, SiPostman, SiPython, SiReact, SiRedux, SiTailwindcss,
  SiTelegram, SiTypescript, SiVercel, SiVite,
} from 'react-icons/si';

// Names match the "Made with" names on projects, which is how the page finds where each tool was used.
const groups = [
  {
    title: 'What your customers see',
    color: '#5aa9ff',
    text: 'The screens, buttons and movement. These keep a site quick and comfortable on a phone.',
    tools: [
      ['React', SiReact, '#0b7f9e'], ['Next.js', SiNextdotjs, '#17130f'], ['TypeScript', SiTypescript, '#3178c6'],
      ['JavaScript', SiJavascript, '#a88b00'], ['Tailwind CSS', SiTailwindcss, '#0891b2'], ['HTML', SiHtml5, '#e34f26'],
      ['CSS', SiCss, '#1572b6'], ['Redux', SiRedux, '#764abc'], ['Bootstrap', SiBootstrap, '#7952b3'],
      ['Framer Motion', SiFramer, '#17130f'], ['GSAP', SiGreensock, '#4d8a00'], ['Vite', SiVite, '#646cff'],
    ],
  },
  {
    title: 'What runs behind it',
    color: '#ff9a4d',
    text: 'Logins, payments, orders and messages. The part nobody sees until it goes wrong.',
    tools: [
      ['Node.js', SiNodedotjs, '#3c873a'], ['Express', SiExpress, '#17130f'], ['Python', SiPython, '#3776ab'],
      ['GraphQL', SiGraphql, '#d10a90'], ['Telegram Bot API', SiTelegram, '#1f8fc9'],
    ],
  },
  {
    title: 'Where your data lives',
    color: '#4fc27a',
    text: 'Customers, orders and records, stored so you can find them again.',
    tools: [
      ['MongoDB', SiMongodb, '#3b8f3e'], ['PostgreSQL', SiPostgresql, '#4169e1'], ['MySQL', SiMysql, '#3a6f94'],
      ['Firebase', SiFirebase, '#d97706'],
    ],
  },
  {
    title: 'How I test and launch',
    color: '#9b7bff',
    text: 'Every change is saved, checked and put online without taking your site down.',
    tools: [
      ['Git', SiGit, '#e0452a'], ['GitHub', SiGithub, '#17130f'], ['Vercel', SiVercel, '#17130f'],
      ['Docker', SiDocker, '#1d7fd1'], ['AWS', FaAws, '#b86200'], ['Google Cloud', SiGooglecloud, '#4285f4'],
      ['Postman', SiPostman, '#e8531f'], ['Playwright', FlaskConical, '#2a8c46'],
    ],
  },
  {
    title: 'How I design',
    color: '#ffd23f',
    text: 'You see the look and agree on it before I write the code.',
    tools: [['Figma', SiFigma, '#e0441a'], ['Photoshop', DiPhotoshop, '#0a78c2'], ['Canva', Palette, '#0097a0']],
  },
];

const usedIn = (name, projects) => projects.filter((p) => p.stack.some((s) => s.toLowerCase() === name.toLowerCase()));

export const toolGroupsFor = (projects) => groups.map((group) => ({
  ...group,
  tools: group.tools.map(([name, Icon, color]) => ({ name, Icon, color, projects: usedIn(name, projects) })),
}));

const everyday = ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'MongoDB', 'PostgreSQL', 'Firebase', 'Figma', 'Docker'];
export const everydayTools = everyday.map((name) => toolGroupsFor([]).flatMap((g) => g.tools).find((t) => t.name === name));
