import { Link } from 'react-router-dom';
import portrait from '../assets/portrait.webp';
import resume from '../assets/MUBARAK OYEWOLE_Full Stack Engineer.pdf';
import Checklist from '../components/Checklist';
import GlassPortrait from '../components/GlassPortrait';
import { ProjectStack, ProjectTiles } from '../components/ProjectPanel';
import Services from '../components/Services';
import WhatsAppLink from '../components/WhatsAppLink';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';
import { everydayTools } from '../tools';

const steps = [
  ['You tell me the idea', 'Rough is fine. A WhatsApp message is enough to start.'],
  ['I send a scope and a price', 'In writing, so we both know what’s included.'],
  ['You watch it take shape', 'A private link you can open on your phone while I build.'],
  ['We go live', 'On your domain, with a walk-through of how to run it.'],
];

const years = [
  ['2023', 'Finished Computer Science at Sokoto State University and joined Notzero Technology as a full-stack developer.'],
  ['2024', 'Built React interfaces and the servers behind them at Notzero, and started my NYSC service year.'],
  ['2025', 'Studied Software Engineering at SQI College of ICT and built JustHome on my own.'],
  ['2026', 'Freelancing. VMC went live, and OyaCode and HealthSeeker are on the way.'],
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
      <section className="wrap">
        <div className="hero">
          <GlassPortrait />
          <div className="hero-text">
            <p className="available">Available for freelance work</p>
            <h1>I build the app your business runs on</h1>
            <p className="lead">
              I’m Tobi, a freelance full-stack developer in Abuja. Bring me the blurry idea and
              I’ll handle the payments, the logins, the admin and the pages your customers see.
            </p>
            <div className="actions">
              <WhatsAppLink>Message me on WhatsApp</WhatsAppLink>
              <Link className="button button-quiet" to="/#work">See the work</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="wrap band">
        <div className="band-head">
          <h2>Real products, not mock-ups</h2>
          <p>Each one has a story: the problem, what I built, and what I’d tell you about it over a call.</p>
        </div>
        <ProjectStack projects={featured} />
        {rest.length > 0 && <ProjectTiles projects={rest} />}
      </section>

      <section id="how" className="band process">
        <div className="wrap">
          <div className="band-head">
            <h2>Blurry idea in, working product out</h2>
            <p>That’s OyaCode below, coming into focus the way your project will.</p>
          </div>
          <ol>
            {steps.map(([title, text], i) => (
              <li key={title} style={{ '--i': i }}>
                <div className="slab" aria-hidden><img src="/projects/oyacode-home.webp" alt="" width="1600" height="1000" loading="lazy" /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="services" className="wrap band">
        <div className="band-head">
          <h2>Pick what you need</h2>
          <p>Every job is priced on its own, so you pay for what you asked for.</p>
        </div>
        <Services />
      </section>

      <section id="story" className="wrap band story">
        <div className="story-top">
          <div>
            <h2>One person, from first sketch to live site</h2>
            <p>
              I design as well as code, so nothing gets lost between the two. OyaCode is built to hold
              people’s money, so every kobo has a record. HealthSeeker is built to hold medical
              history, so each person sees only what their role allows. That’s the care I bring to
              client work.
            </p>
            <p>Away from the keyboard, it’s movies, anime and music.</p>
            <a className="button button-quiet" href={resume} download>Download my résumé</a>
          </div>
          <div className="photos">
            <figure>
              <img className="photo-me" src={portrait} alt="Illustrated portrait of Tobi" width="711" height="804" loading="lazy" />
              <figcaption>Me, in Abuja</figcaption>
            </figure>
            <figure>
              <img src="/projects/oyacode-phone.webp" alt="OyaCode wallet on a phone" width="780" height="1688" loading="lazy" />
              <figcaption>OyaCode, 2026</figcaption>
            </figure>
          </div>
        </div>
        <ol className="years">
          {years.map(([year, text], i) => (
            <li key={year} style={{ '--i': i }}><h3>{year}</h3><p>{text}</p></li>
          ))}
        </ol>
        <div className="tool-line">
          <ul aria-label="Tools I use most">
            {everydayTools.map((tool) => (
              <li key={tool.name}><tool.Icon size={30} color={tool.color} title={tool.name} /></li>
            ))}
          </ul>
          <Link to="/tools">See all my tools</Link>
        </div>
      </section>

      <section className="wrap"><Checklist /></section>
    </>
  );
};

export default Home;
