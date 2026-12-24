import { ProjectStack, ProjectTiles } from '../components/ProjectPanel';
import usePageMeta from '../lib/usePageMeta';
import { projects } from '../site';

const Projects = () => {
  usePageMeta(
    'Work by Tobi Oyewole, freelance full-stack developer | tobithedev',
    `The problem, the build and the result behind ${projects.slice(0, 4).map((p) => p.title).join(', ')} and more.`,
  );
  return (
    <div className="wrap section page-top">
      <h1>The work, and the story behind it</h1>
      <ProjectStack projects={projects.filter((p) => p.featured)} />
      <ProjectTiles projects={projects.filter((p) => !p.featured)} />
    </div>
  );
};

export default Projects;
