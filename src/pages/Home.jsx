import { Link } from 'react-router-dom';
import healthseeker from '../assets/icons/healthseeker.webp';
import oyacode from '../assets/icons/oyacode.webp';
import tobi from '../assets/tobi.webp';
import resume from '../assets/MUBARAK OYEWOLE_Full Stack Engineer.pdf';
import Checklist from '../components/Checklist';
import Hero from '../components/Hero';
import PostList from '../components/PostList';
import { ProjectList, ProjectStack } from '../components/ProjectPanel';
import Process from '../components/Process';
import Services from '../components/Services';
import SketchToScreen from '../components/SketchToScreen';
import revealOnView from '../lib/revealOnView';
import usePageMeta from '../lib/usePageMeta';
import useProjects from '../lib/useProjects';
import { everydayTools } from '../tools';

const years = [
  ['2023', 'Finished Computer Science at Sokoto State University and joined Notzero Technology as a full-stack developer.'],
  ['2024', 'Built React interfaces and the servers behind them at Notzero, and started my NYSC service year.'],
  ['2025', 'Studied Software Engineering at SQI College of ICT and built JustHome on my own.'],
  ['2026', 'Freelancing. VMC went live, and OyaCode and HealthSeeker are on the way.'],
];

const Home = () => {
  const { projects, posts } = useProjects();
  usePageMeta(
    'Tobi Oyewole, freelance full-stack developer in Abuja | tobithedev',
    'Freelance full-stack developer in Abuja, Nigeria. I build web apps with payments, logins and an admin you can run yourself. See OyaCode, HealthSeeker, VMC and more.',
  );
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <>
      <Hero />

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
          <p>An example job: a clothes seller who is tired of answering DMs.</p>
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
            <p>I design as well as code, so nothing gets lost between the two, and you deal with me the whole way.</p>
            <ul className="care">
              <li><img src={oyacode} alt="" width="56" height="56" /><p><strong>OyaCode is built to hold people’s money</strong>so every kobo has a record.</p></li>
              <li><img src={healthseeker} alt="" width="56" height="56" /><p><strong>HealthSeeker is built to hold medical history</strong>so each person sees only what their role allows.</p></li>
            </ul>
            <p>Away from the keyboard, it’s movies, anime and music.</p>
            <a className="button button-quiet" href={resume} download>Download my résumé</a>
          </div>
          <div className="photos">
            <figure className="photo-me">
              <img src={tobi} alt="Illustrated portrait of Tobi" width="1422" height="1608" loading="lazy" />
              <figcaption>Me, in Abuja</figcaption>
            </figure>
            <figure className="photo-work">
              <SketchToScreen />
              <figcaption>OyaCode, sketch to screen</figcaption>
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

      {posts.length > 0 && (
        <section className="wrap section home-blog">
          <h2>Notes from the work</h2>
          <PostList posts={posts.slice(0, 3)} heading="h3" />
          <Link className="button button-quiet" to="/blog">Read all posts</Link>
        </section>
      )}

      <section className="wrap"><Checklist /></section>
    </>
  );
};

export default Home;
