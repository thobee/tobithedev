import { ProjectRow, ProjectStack } from '../components/ProjectPanel';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';

const Projects = () => {
  usePageMeta(
    'Work by Tobi Oyewole, freelance full-stack developer | tobithedev',
    `The problem, the build and the result behind ${projects.slice(0, 4).map((p) => p.title).join(', ')} and more.`,
  );
  return (
    <div className="wrap section page-top page-center">
      <h1>The work, and the story behind it</h1>
      <ProjectStack projects={projects.filter((p) => p.featured)} />
      <ul className="rows">
        {projects.filter((p) => !p.featured).map((p) => <ProjectRow key={p.slug} project={p} />)}
      </ul>
    </div>
  );
};

export default Projects;
