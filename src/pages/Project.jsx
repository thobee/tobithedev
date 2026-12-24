import { Link, useParams } from 'react-router-dom';
import WhatsAppLink from '../components/WhatsAppLink';
import { inkFor } from '../lib/ink';
import usePageMeta from '../lib/usePageMeta';
import useProjects from '../lib/useProjects';
import NotFound from './NotFound';

const paragraphs = (text) => text.split(/\n{2,}/).filter(Boolean).map((p) => <p key={p}>{p}</p>);

const Part = ({ title, children }) => (
  <section className="case-part">
    <h2>{title}</h2>
    <div>{children}</div>
  </section>
);

const Case = ({ project, projects }) => {
  usePageMeta(`${project.title}: ${project.tagline} | tobithedev`, project.problem.slice(0, 155) || project.tagline);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <article>
      <header className={`case-top ink-${inkFor(project.color)}`} style={{ '--panel': project.color }}>
        <div className="wrap">
          <h1>{project.title}</h1>
          <p className="lead">{project.tagline}</p>
          <p className="case-facts">{project.status}, {project.year}</p>
          {project.link && (
            <a className="case-link" href={project.link} target="_blank" rel="noopener noreferrer">Open the live site</a>
          )}
          <img src={project.cover} alt={`${project.title} main screen`} width="1600" height="1000" />
        </div>
      </header>

      <div className="wrap case-body">
        {project.problem && <Part title="The problem">{paragraphs(project.problem)}</Part>}
        {project.built && (
          <Part title="What I built">
            <ul>{project.built.split('\n').filter(Boolean).map((line) => <li key={line}>{line}</li>)}</ul>
          </Part>
        )}
        {project.gallery.length > 0 && (
          <div className="case-gallery">
            {project.gallery.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`${project.title}, screen ${i + 2}`}
                loading="lazy"
                onLoad={(e) => e.target.classList.toggle('tall', e.target.naturalHeight > e.target.naturalWidth)}
              />
            ))}
          </div>
        )}
        {project.journey && <Part title="How it went">{paragraphs(project.journey)}</Part>}
        {project.outcome && <Part title="Where it stands">{paragraphs(project.outcome)}</Part>}
        {project.stack.length > 0 && <Part title="Made with"><p>{project.stack.join(', ')}</p></Part>}

        <div className="case-end">
          <WhatsAppLink message={`Hi Tobi, I saw ${project.title} and I'd like something like it.`}>I want something like this</WhatsAppLink>
          {next !== project && <Link className="button button-quiet" to={`/projects/${next.slug}`}>Next: {next.title}</Link>}
        </div>
      </div>
    </article>
  );
};

const Project = () => {
  const { slug } = useParams();
  const { projects, settled } = useProjects();
  const project = projects.find((p) => p.slug === slug);
  if (project) return <Case key={slug} project={project} projects={projects} />;
  return settled ? <NotFound /> : <div className="page-top" style={{ minHeight: '100vh' }} />; // It may be a new one, still on its way.
};

export default Project;
