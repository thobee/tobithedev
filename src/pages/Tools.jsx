import { useState } from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';
import { toolGroups } from '../tools';

const Tools = () => {
  usePageMeta(
    'Tools and tech stack | Tobi Oyewole, freelance full-stack developer',
    'The tools I build with, from React and Next.js to Node.js, MongoDB and PostgreSQL, what each one does for your project, and where I’ve used it.',
  );
  const [picked, setPicked] = useState(null);
  const groups = toolGroups
    .map((group) => ({ ...group, tools: group.tools.filter((t) => !picked || t.projects.includes(picked)) }))
    .filter((group) => group.tools.length > 0);
  const count = groups.reduce((total, group) => total + group.tools.length, 0);
  const choices = projects.filter((p) => toolGroups.some((g) => g.tools.some((t) => t.projects.includes(p))));

  return (
    <div className="wrap">
      <div className="frame block tools">
        <h1>The tools I build with</h1>
        <p className="lead">
          You don’t need to know these names to work with me. Here’s what each group does for your
          project, and the projects I’ve used them in.
        </p>

        <p className="tools-pick" id="tools-pick">See what built each project</p>
        <div className="tabs" role="group" aria-labelledby="tools-pick">
          <button type="button" aria-pressed={!picked} onClick={() => setPicked(null)}>All tools</button>
          {choices.map((p) => (
            <button key={p.slug} type="button" aria-pressed={picked === p} onClick={() => setPicked(p)}>{p.title}</button>
          ))}
        </div>
        <p className="tools-result">
          <span role="status">{picked ? `${picked.title} uses ${count} of these tools.` : `${count} tools in ${groups.length} groups.`}</span>
          {picked && <Link to={`/projects/${picked.slug}`}>Read its story</Link>}
        </p>

        <div className={picked ? 'tool-groups picked' : 'tool-groups'}>
          {groups.map((group) => (
            <section key={`${group.title}-${picked?.slug}`} className="tool-group" style={{ '--panel': group.color }}>
              <h2>{group.title}</h2>
              <p>{group.text}</p>
              <ul>
                {group.tools.map((tool) => (
                  <li key={tool.name}>
                    <tool.Icon size={40} color={tool.color} aria-hidden />
                    <h3>{tool.name}</h3>
                    {!picked && tool.projects.length > 0 && (
                      <p>
                        Used in{' '}
                        {tool.projects.map((p, i) => (
                          <span key={p.slug}>{i > 0 && ', '}<Link to={`/projects/${p.slug}`}>{p.title}</Link></span>
                        ))}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Tools;
