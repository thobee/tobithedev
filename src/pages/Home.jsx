import { Drawer, Phone, Relay, Vault } from '@lucasmarkes/hairline/react';
import { Link } from 'react-router-dom';
import GlassPortrait from '../components/GlassPortrait';
import { ProjectPanel, ProjectRow } from '../components/ProjectPanel';
import WhatsAppLink from '../components/WhatsAppLink';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';

const services = [
  {
    Figure: Vault,
    title: 'Payments and wallets',
    text: 'Bank transfer, card and crypto, with a record behind every naira. In OyaCode, a refund happens by itself when a code never arrives.',
  },
  {
    Figure: Drawer,
    title: 'An admin you can run',
    text: 'Change products, check payments and manage users without calling a developer each time.',
  },
  {
    Figure: Phone,
    title: 'Built for the phone first',
    text: 'Big buttons, short steps and quick pages. The laptop version comes after, not before.',
  },
  {
    Figure: Relay,
    title: 'Your tools, connected',
    text: 'WhatsApp, Telegram, email and your payment company, joined up so one action updates the rest.',
  },
];

const steps = [
  ['You tell me the problem', 'A WhatsApp message is enough to start.'],
  ['I send a scope and a price', 'In writing, so we both know what’s included.'],
  ['You watch it take shape', 'A private link you can open on your phone while I build.'],
  ['We go live', 'On your domain, with a walk-through of how to run it.'],
];

const Home = () => {
  usePageMeta(
    'Tobi Oyewole, freelance full-stack developer in Abuja | tobithedev',
    'Freelance full-stack developer in Abuja, Nigeria. I build web apps with payments, logins and an admin you can run yourself. See OyaCode, HealthSeeker, VMC and more.',
  );
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <>
      <section className="wrap hero">
        <div className="frame hero-main">
          <div className="hero-text">
            <p className="available">Available for freelance work</p>
            <h1>I build the app your business runs on</h1>
            <p className="lead">
              I’m Tobi, a freelance full-stack developer in Abuja. I handle the payments,
              the logins, the admin and the pages your customers see.
            </p>
            <div className="actions">
              <WhatsAppLink>Message me on WhatsApp</WhatsAppLink>
              <Link className="button button-quiet" to="/#work">See the work</Link>
            </div>
          </div>
          <GlassPortrait />
        </div>
        <ul className="frame hero-names" aria-label="Products I’ve built">
          {projects.slice(0, 6).map((p) => (
            <li key={p.slug}><Link to={`/projects/${p.slug}`}>{p.title}</Link></li>
          ))}
        </ul>
      </section>

      <section id="work" className="wrap section">
        <h2>Products I’ve built</h2>
        <div className="panels">
          {featured.map((project) => <ProjectPanel key={project.slug} project={project} />)}
        </div>
        {rest.length > 0 && (
          <ul className="rows">
            {rest.map((project) => <ProjectRow key={project.slug} project={project} />)}
          </ul>
        )}
      </section>

      <section id="services" className="wrap section">
        <h2>What you can hand to me</h2>
        <div className="services">
          {services.map((service) => (
            <div key={service.title} className="service">
              <service.Figure intensity={0.7} />
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="story" className="story">
        <div className="wrap story-grid">
          <h2>One person, from first sketch to live site</h2>
          <div className="story-text">
            <p>
              I’m Mubarak Oyewole, but call me Tobi. I studied Computer Science at Sokoto State
              University, then spent 2023 to 2025 as a full-stack developer at Notzero Technology,
              building interfaces in React and the servers behind them.
            </p>
            <p>
              On the side I kept building my own things. JustHome came first, a place to search for
              rentals and save the ones you like. Then the work got more serious. OyaCode is built to
              hold people’s money, so every kobo has a record. HealthSeeker is built to hold medical
              history, so each person sees only what their role allows.
            </p>
            <p>
              That’s the care I bring to client work now that I freelance. I design as well as code, so
              nothing gets lost between the two. Away from the keyboard,
              it’s movies, anime and music.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2>How we’d work together</h2>
        <ol className="steps">
          {steps.map(([title, text]) => (
            <li key={title}><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
      </section>
    </>
  );
};

export default Home;
