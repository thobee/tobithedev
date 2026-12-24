import { Link } from 'react-router-dom';
import usePageMeta from '../lib/usePageMeta';
import { toolGroups } from '../tools';

const Tools = () => {
  usePageMeta(
    'Tools and tech stack | Tobi Oyewole, freelance full-stack developer',
    'The tools I build with, from React and Next.js to Node.js, MongoDB and PostgreSQL, what each one does for your project, and where I’ve used it.',
  );
  return (
    <div className="wrap">
      <div className="frame block tools-top">
        <h1>The tools I build with</h1>
        <p className="lead">
          You don’t need to know these names to work with me. Here’s what each group does for your
          project, and the projects I’ve used them in.
        </p>
      </div>
      {toolGroups.map((group) => (
        <section key={group.title} className="frame tool-group">
          <div>
            <h2>{group.title}</h2>
            <p>{group.text}</p>
          </div>
          <ul>
            {group.tools.map((tool) => (
              <li key={tool.name}>
                <tool.Icon size={32} color={tool.color} aria-hidden />
                <div>
                  <h3>{tool.name}</h3>
                  {tool.projects.length > 0 && (
                    <p>
                      Used in{' '}
                      {tool.projects.map((p, i) => (
                        <span key={p.slug}>{i > 0 && ', '}<Link to={`/projects/${p.slug}`}>{p.title}</Link></span>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default Tools;
