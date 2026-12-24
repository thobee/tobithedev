import { Link } from 'react-router-dom';
import portrait from '../assets/portrait.webp';
import resume from '../assets/MUBARAK OYEWOLE_Full Stack Engineer.pdf';
import GlassPortrait from '../components/GlassPortrait';
import { ProjectRow, ProjectStack } from '../components/ProjectPanel';
import Services from '../components/Services';
import WhatsAppLink from '../components/WhatsAppLink';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';
import { everydayTools } from '../tools';

const reasons = [
  ['It looks old', 'People judge the business by the site. A modern look earns trust and keeps them reading.'],
  ['It’s hard to use', 'If visitors can’t find the price or the button, they leave. I make the next step obvious.'],
  ['It gets visits but no messages', 'The words, the layout and the buttons should all lead to one thing: people contacting you.'],
  ['It breaks on phones', 'I design for the phone first, then the laptop.'],
  ['It’s slow', 'Heavy pages cost your visitors data and patience. I keep them light.'],
  ['The business has moved on', 'You’ve grown. Your site should show what you do now, not two years ago.'],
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

      <section id="work" className="wrap">
        <div className="frame block">
          <h2>Some of my featured projects</h2>
          <ProjectStack projects={featured} />
          {rest.length > 0 && (
            <ul className="rows">
              {rest.map((project) => <ProjectRow key={project.slug} project={project} />)}
            </ul>
          )}
        </div>
      </section>

      <section id="story" className="wrap">
        <div className="frame block story">
          <h2>My story</h2>
          <p>
            <strong>I’m Tobi, a full-stack developer who designs as well as codes.</strong> I studied
            Computer Science at Sokoto State University, then spent 2023 to 2025 at Notzero Technology,
            building interfaces in React and the servers behind them.
          </p>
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
          <p>
            <strong>I’m always building.</strong> JustHome came first, a place to search for rentals and
            save the ones you like. Then the work got more serious. OyaCode is built to hold people’s
            money, so every kobo has a record. HealthSeeker is built to hold medical history, so each
            person sees only what their role allows. That’s the care I bring to client work.
          </p>
          <p>Away from the keyboard, it’s movies, anime and music.</p>
          <a className="button" href={resume} download>Download my résumé</a>
        </div>
      </section>

      <section id="services" className="wrap">
        <div className="frame block">
          <h2>What can I do for you?</h2>
          <Services />
        </div>
      </section>

      <section className="wrap">
        <div className="frame block">
          <h2>The tools I build with</h2>
          <ul className="tool-row">
            {everydayTools.map((tool) => (
              <li key={tool.name}><tool.Icon size={24} color={tool.color} aria-hidden />{tool.name}</li>
            ))}
          </ul>
          <div className="actions"><Link className="button button-quiet" to="/tools">See all my tools</Link></div>
        </div>
      </section>

      <section className="wrap">
        <div className="frame block">
          <h2>Get the website you want without the headache</h2>
          <p className="lead block-lead">Does any of this sound like the site you have now?</p>
          <dl className="reasons">
            {reasons.map(([title, text]) => (
              <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
            ))}
          </dl>
          <div className="actions">
            <WhatsAppLink message="Hi Tobi, my website needs work. Can you take a look?">Let’s get started</WhatsAppLink>
            <Link className="button button-quiet" to="/#how">How I work</Link>
          </div>
        </div>
      </section>

      <section id="how" className="wrap">
        <div className="frame block">
          <h2>How we’d work together</h2>
          <ol className="steps">
            {steps.map(([title, text]) => (
              <li key={title}><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
};

export default Home;
