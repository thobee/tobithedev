import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { ArrowDown, ArrowUp, ExternalLink, Maximize2, Minimize2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { emptyProject } from '../../shared/projects';
import portrait from '../assets/portrait.webp';
import api from './api';
import ProjectForm from './ProjectForm';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
};
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const TopBar = ({ onSignOut }) => (
  <header className="bar">
    <span className="bar-name"><img src={portrait} alt="" width="40" height="40" /> tobithedev</span>
    <a href="/" target="_blank" rel="noopener">View site <ExternalLink size={16} aria-hidden /></a>
    <button type="button" onClick={onSignOut}>Sign out</button>
  </header>
);

const Tool = ({ label, icon, ...rest }) => (
  <button type="button" className="tool" aria-label={label} title={label} {...rest}>{icon}</button>
);

const Item = ({ project, cover, isFirst, isLast, busy, onEdit, onMove, onResize, onRemove }) => (
  <li className={project.featured ? 'item item-large' : 'item'} style={{ '--panel': project.color }}>
    <button type="button" className="item-shot" onClick={onEdit} tabIndex={-1} aria-hidden><img src={cover} alt="" /></button>
    <div className="item-text">
      <h3>{project.title}</h3>
      <p>{project.tagline}</p>
      <span className={`pill pill-${project.status.toLowerCase().replace(/ /g, '-')}`}>{project.status}</span>
    </div>
    <div className="item-tools">
      <button type="button" className="tool tool-edit" onClick={onEdit} aria-label={`Edit ${project.title}`}><Pencil size={16} aria-hidden /> Edit</button>
      <Tool label={`Move ${project.title} up`} icon={<ArrowUp size={18} aria-hidden />} disabled={isFirst || busy} onClick={() => onMove(-1)} />
      <Tool label={`Move ${project.title} down`} icon={<ArrowDown size={18} aria-hidden />} disabled={isLast || busy} onClick={() => onMove(1)} />
      <Tool
        label={project.featured ? `Show ${project.title} small` : `Show ${project.title} large`}
        icon={project.featured ? <Minimize2 size={18} aria-hidden /> : <Maximize2 size={18} aria-hidden />}
        disabled={busy}
        onClick={onResize}
      />
      <Tool label={`Remove ${project.title}`} icon={<Trash2 size={18} aria-hidden />} disabled={busy} onClick={onRemove} />
    </div>
  </li>
);

const Manager = ({ onSignedOut }) => {
  const [saved, setSaved] = useState(null); // what the back end holds: { projects, version }
  const [projects, setProjects] = useState([]);
  const [pictures, setPictures] = useState({}); // pictures added in this visit, by path
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState(null); // { message, slug, undo }

  useEffect(() => {
    api('projects').then(
      (data) => { setSaved(data); setProjects(data.projects); },
      (error) => setProblem(error.message),
    );
  }, []);

  const publish = async (next, result) => {
    const used = new Set(next.flatMap((p) => [p.cover, ...p.gallery]));
    const uploads = Object.values(pictures).filter((p) => !p.uploaded && used.has(p.path));
    setBusy(true);
    setProblem('');
    setDone(null);
    try {
      for (const { path, blob } of uploads) {
        await api(`pictures?path=${encodeURIComponent(path)}`, 'PUT', blob);
        setPictures((all) => ({ ...all, [path]: { ...all[path], uploaded: true } }));
      }
      const data = await api('projects', 'PUT', { projects: next, version: saved.version });
      setSaved(data);
      setProjects(data.projects);
      setDone(result);
      return true;
    } catch (error) {
      setProblem(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    try {
      await api('session', 'DELETE');
      onSignedOut();
    } catch (error) {
      setProblem(error.message);
    }
  };

  if (!saved) {
    return (
      <main className="desk" aria-busy={!problem}>
        {problem ? <Banner status="error" title={problem} /> : (
          <>
            <p className="sr">Loading your projects</p>
            <div className="ghost ghost-title" /><div className="ghost-grid"><div className="ghost" /><div className="ghost" /><div className="ghost" /></div>
          </>
        )}
      </main>
    );
  }

  const edit = (project) => { setDone(null); setProblem(''); setEditing(project); window.scrollTo(0, 0); };
  const close = () => { setEditing(null); setProblem(''); window.scrollTo(0, 0); };

  if (editing) {
    const save = async (project) => {
      const exists = saved.projects.some((p) => p.slug === project.slug);
      const next = exists ? projects.map((p) => (p.slug === project.slug ? project : p)) : [project, ...projects];
      if (await publish(next, { message: `${project.title} is published. It’s on your site now.`, slug: project.slug })) close();
    };
    return (
      <ProjectForm
        project={editing}
        takenSlugs={projects.map((p) => p.slug)}
        pictures={pictures}
        addPicture={(p) => setPictures((all) => ({ ...all, [p.path]: p }))}
        onPublish={save}
        onCancel={close}
        busy={busy}
        problem={problem}
      />
    );
  }

  const changed = JSON.stringify(projects) !== JSON.stringify(saved.projects);
  const large = projects.filter((p) => p.featured);
  const small = projects.filter((p) => !p.featured);

  /** Swaps a project with its neighbour in the same group, because that is the order visitors see. */
  const move = (group, index, by) => {
    const [a, b] = [group[index], group[index + by]];
    setProjects(projects.map((p) => (p === a ? b : p === b ? a : p)));
  };
  const resize = (project) => setProjects(projects.map((p) => (p === project ? { ...p, featured: !p.featured } : p)));
  const remove = async () => {
    const undo = saved.projects;
    await publish(projects.filter((p) => p.slug !== removing.slug), { message: `${removing.title} is off your site.`, undo });
    setRemoving(null);
  };

  const group = (title, text, items) => (
    <section className="group">
      <h2>{title}</h2>
      <p>{text}</p>
      {items.length > 0 ? (
        <ul>
          {items.map((p, i) => (
            <Item
              key={p.slug}
              project={p}
              cover={pictures[p.cover]?.preview ?? p.cover}
              isFirst={i === 0}
              isLast={i === items.length - 1}
              busy={busy}
              onEdit={() => edit(p)}
              onMove={(by) => move(items, i, by)}
              onResize={() => resize(p)}
              onRemove={() => setRemoving(p)}
            />
          ))}
        </ul>
      ) : <p className="group-empty">Nothing here yet.</p>}
    </section>
  );

  return (
    <>
      <TopBar onSignOut={signOut} />
      <main className="desk">
        <div className="desk-head">
          <div>
            <h1>{greeting()}, Tobi</h1>
            <p>{count(projects.length, 'project')} on your site, {projects.filter((p) => p.status === 'Live').length} of them live.</p>
          </div>
          <Button variant="primary" size="lg" label="Add a project" icon={<Plus size={18} aria-hidden />} onClick={() => edit(emptyProject())} />
        </div>
        {problem && <Banner status="error" title={problem} />}
        {group('Large on the home page', 'Full-width panels, in this order. The first one also sits beside your portrait at the top.', large)}
        {group('Small, in the list below', 'One line each, under the large ones.', small)}
      </main>

      <div className="dock" role="status">
        {changed ? (
          <div className="note">
            <span>You changed how projects are shown.</span>
            <button type="button" disabled={busy} onClick={() => setProjects(saved.projects)}>Undo</button>
            <button type="button" className="note-main" disabled={busy} onClick={() => publish(projects, { message: 'Published. It’s on your site now.' })}>{busy ? 'Publishing…' : 'Publish'}</button>
          </div>
        ) : done && (
          <div className="note">
            <span>{done.message}</span>
            {done.undo && <button type="button" disabled={busy} onClick={() => publish(done.undo, { message: 'It’s back on your site.' })}>Undo</button>}
            {done.slug && <a href={`/projects/${done.slug}`} target="_blank" rel="noopener">See it</a>}
            <button type="button" aria-label="Close this message" onClick={() => setDone(null)}><X size={18} aria-hidden /></button>
          </div>
        )}
      </div>

      <AlertDialog
        isOpen={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.title ?? 'project'}?`}
        description="It will come off your site straight away. You can undo it right after."
        actionLabel="Remove project"
        isActionLoading={busy}
        onAction={remove}
      />
    </>
  );
};

export default Manager;
