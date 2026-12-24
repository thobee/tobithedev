import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-stone/theme.css';
import './admin.css';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Theme } from '@astryxdesign/core/theme';
import { stoneTheme } from '@astryxdesign/theme-stone/built';
import { useCallback, useEffect, useState } from 'react';
import { emptyProject } from '../../shared/projects';
import usePageMeta from '../lib/usePageMeta';
import ProjectForm from './ProjectForm';

const MAX_UPLOAD = 4_000_000; // Vercel refuses requests above 4.5 MB.

async function api(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      headers: body && { 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the site. Check your internet and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong. Try again.'), { status: response.status });
  return data;
}

const SignIn = ({ configured, onSignedIn }) => {
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      await api('session', 'POST', { password });
      onSignedIn();
    } catch (error) {
      setProblem(error.message);
      setBusy(false);
    }
  };

  if (!configured) {
    return (
      <Banner
        status="warning"
        title="The admin page needs two settings first"
        description="Add ADMIN_PASSWORD (12 characters or more) and GITHUB_TOKEN in Vercel, then redeploy. The README has the steps."
      />
    );
  }
  return (
    <form className="admin-signin" onSubmit={submit}>
      <h1>Sign in to add projects</h1>
      <TextInput
        type="password"
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
        status={problem ? { type: 'error', message: problem } : undefined}
        width="100%"
      />
      <Button type="submit" variant="primary" size="lg" label="Sign in" isLoading={busy} />
    </form>
  );
};

const Manager = ({ onSignedOut }) => {
  const [saved, setSaved] = useState(null); // what GitHub holds: { projects, version }
  const [projects, setProjects] = useState([]);
  const [pictures, setPictures] = useState({}); // pictures added in this visit, by path
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState('');

  useEffect(() => {
    api('projects').then(
      (data) => { setSaved(data); setProjects(data.projects); },
      (error) => setProblem(error.message),
    );
  }, []);

  const publish = async (next, message) => {
    const used = new Set(next.flatMap((p) => [p.cover, ...p.gallery]));
    const images = Object.values(pictures)
      .filter((p) => !p.uploaded && used.has(p.path))
      .map(({ path, data }) => ({ path, data }));
    if (images.reduce((total, i) => total + i.data.length, 0) > MAX_UPLOAD) {
      setProblem('That’s too many pictures at once. Publish with a few, then edit the project to add the rest.');
      return false;
    }
    setBusy(true);
    setProblem('');
    setDone('');
    try {
      const data = await api('projects', 'PUT', { projects: next, images, version: saved.version });
      setSaved(data);
      setProjects(data.projects);
      setPictures((all) => Object.fromEntries(
        Object.entries(all).map(([path, p]) => [path, images.some((i) => i.path === path) ? { ...p, uploaded: true } : p]),
      ));
      setDone(message);
      window.scrollTo(0, 0);
      return true;
    } catch (error) {
      setProblem(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (project) => {
    const exists = saved.projects.some((p) => p.slug === project.slug);
    const next = exists ? projects.map((p) => (p.slug === project.slug ? project : p)) : [project, ...projects];
    if (await publish(next, `${project.title} is published. It shows on your site in about a minute.`)) setEditing(null);
  };

  const move = (index, by) => {
    const next = [...projects];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setProjects(next);
  };

  const remove = async () => {
    const { slug, title } = removing;
    await publish(projects.filter((p) => p.slug !== slug), `${title} is removed. It leaves your site in about a minute.`);
    setRemoving(null);
  };

  const signOut = async () => {
    try {
      await api('session', 'DELETE');
      onSignedOut();
    } catch (error) {
      setProblem(error.message);
    }
  };

  if (!saved) return problem ? <Banner status="error" title={problem} /> : <p>Loading your projects…</p>;

  if (editing) {
    return (
      <ProjectForm
        project={editing}
        takenSlugs={projects.map((p) => p.slug)}
        pictures={pictures}
        addPicture={(p) => setPictures((all) => ({ ...all, [p.path]: p }))}
        onPublish={save}
        onCancel={() => { setEditing(null); setProblem(''); }}
        busy={busy}
        problem={problem}
      />
    );
  }

  const reordered = projects.some((p, i) => p.slug !== saved.projects[i]?.slug);
  const edit = (project) => { setDone(''); setProblem(''); setEditing(project); window.scrollTo(0, 0); };

  return (
    <>
      <div className="admin-head">
        <h1>Your projects</h1>
        <Button variant="primary" size="lg" label="Add a project" onClick={() => edit(emptyProject())} />
      </div>
      {done && <Banner status="success" title={done} />}
      {problem && <Banner status="error" title={problem} />}
      {reordered && (
        <Banner
          status="info"
          title="You changed the order"
          endContent={(
            <>
              <Button size="sm" variant="ghost" label="Undo" isDisabled={busy} onClick={() => setProjects(saved.projects)} />
              <Button size="sm" variant="primary" label="Publish order" isLoading={busy} onClick={() => publish(projects, 'The new order is published. It shows in about a minute.')} />
            </>
          )}
        />
      )}
      <ul className="admin-list">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <img src={pictures[p.cover]?.preview ?? p.cover} alt="" style={{ background: p.color }} />
            <div className="admin-item">
              <h2>{p.title}</h2>
              <p>{p.status}{p.featured && ', large on home page'}</p>
            </div>
            <div className="admin-tools">
              <Button size="sm" label={`Edit ${p.title}`} onClick={() => edit(p)}>Edit</Button>
              <Button size="sm" variant="ghost" label={`Move ${p.title} up`} isDisabled={i === 0 || busy} onClick={() => move(i, -1)}>Up</Button>
              <Button size="sm" variant="ghost" label={`Move ${p.title} down`} isDisabled={i === projects.length - 1 || busy} onClick={() => move(i, 1)}>Down</Button>
              <Button size="sm" variant="ghost" label={`Remove ${p.title}`} isDisabled={busy} onClick={() => setRemoving(p)}>Remove</Button>
            </div>
          </li>
        ))}
      </ul>
      <p className="admin-note">Your site’s code on GitHub is public, so don’t publish anything a client wants kept private.</p>
      <div className="admin-actions">
        <Button variant="ghost" label="Sign out" onClick={signOut} />
      </div>
      <AlertDialog
        isOpen={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.title ?? 'project'}?`}
        description="It will come off your site. Older versions stay in your GitHub history."
        actionLabel="Remove project"
        isActionLoading={busy}
        onAction={remove}
      />
    </>
  );
};

const Admin = () => {
  usePageMeta('Admin | tobithedev', 'Manage projects.', { hidden: true });
  const [session, setSession] = useState(null);
  const [problem, setProblem] = useState('');
  const check = useCallback(() => api('session').then(setSession, (error) => setProblem(error.message)), []);
  useEffect(() => { check(); }, [check]);

  return (
    <Theme theme={stoneTheme} mode="light">
      <main className="admin">
        <p className="admin-top"><a href="/" target="_blank" rel="noopener">View your site</a></p>
        {problem && <Banner status="error" title={problem} />}
        {session && (session.signedIn
          ? <Manager onSignedOut={check} />
          : <SignIn configured={session.configured} onSignedIn={check} />)}
      </main>
    </Theme>
  );
};

export default Admin;
