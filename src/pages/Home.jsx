import { Link } from 'react-router-dom';
import portrait from '../assets/portrait.webp';
import resume from '../assets/MUBARAK OYEWOLE_Full Stack Engineer.pdf';
import Checklist from '../components/Checklist';
import GlassPortrait from '../components/GlassPortrait';
import { ProjectList, ProjectStack } from '../components/ProjectPanel';
import Process from '../components/Process';
import ProjectTicker from '../components/ProjectTicker';
import Services from '../components/Services';
import WhatsAppLink from '../components/WhatsAppLink';
import revealOnView from '../lib/revealOnView';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';
import { everydayTools } from '../tools';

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
      <section className="hero">
        <div className="hero-back" aria-hidden><i /><i /><i /></div>
        <div className="wrap hero-main">
          <p className="available">Available for freelance work</p>
          <h1><span>I build the app</span> <span>your business runs on</span></h1>
          <div className="hero-portrait">
            <img className="peek" src="/projects/oyacode-phone.webp" alt="" width="780" height="1688" />
            <img className="peek" src="/projects/healthseeker-phone.webp" alt="" width="780" height="1688" />
            <GlassPortrait />
          </div>
          <p className="lead">
            I’m Tobi, a freelance full-stack developer in Abuja. I handle the payments,
            the logins, the admin and the pages your customers see.
          </p>
          <div className="actions">
            <WhatsAppLink>Message me on WhatsApp</WhatsAppLink>
            <Link className="button button-quiet" to="/#work">See the work</Link>
          </div>
        </div>
        <ProjectTicker projects={projects} />
      </section>

      <section id="work" className="wrap band">
        <div className="band-head">
          <h2>Real products, not mock-ups</h2>
          <p>Each one has a story: the problem, what I built, and what I’d tell you about it over a call.</p>
        </div>
        <ProjectStack projects={featured} />
        {rest.length > 0 && <ProjectList projects={rest} />}
      </section>

      <section id="how" className="wrap band">
        <div className="band-head">
          <h2>Blurry idea in, working product out</h2>
          <p>An example of how it goes, using OyaCode, my own product.</p>
        </div>
        <Process />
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
        <ol className="years" ref={revealOnView}>
          {years.map(([year, text], i) => (
            <li key={year} style={{ '--i': i }}><h3>{year}</h3><p>{text}</p></li>
          ))}
        </ol>
        <div className="tool-line">
          <ul aria-label="Tools I use most" ref={revealOnView}>
            {everydayTools.map((tool, i) => (
              <li key={tool.name} style={{ '--i': i }}><tool.Icon size={30} color={tool.color} title={tool.name} /></li>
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
