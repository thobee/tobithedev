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
import { MIN_PASSWORD, newSalt, passwordKey } from './password';
import ProjectForm from './ProjectForm';

async function api(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      headers: body && { 'content-type': body instanceof Blob ? body.type : 'application/json' },
      body: body instanceof Blob ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the site. Check your internet and try again.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong. Try again.'), { status: response.status });
  return data;
}

/** Signs in, or sets the password when opened from a one-time setup link (/admin#setup=code). */
const SignIn = ({ salt, onSignedIn }) => {
  const [code, setCode] = useState(() => window.location.hash.match(/^#setup=([\w-]+)$/)?.[1]);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (code && password.length < MIN_PASSWORD) return setProblem(`Use ${MIN_PASSWORD} characters or more.`);
    if (code && password !== repeat) return setProblem('The two passwords are not the same.');
    setBusy(true);
    setProblem('');
    try {
      const useSalt = code ? newSalt() : salt;
      const key = await passwordKey(password, useSalt);
      await api(code ? 'password' : 'session', 'POST', code ? { code, key, salt: useSalt } : { key });
      if (code) {
        window.history.replaceState(null, '', '/admin');
        setCode(undefined);
      }
      onSignedIn();
    } catch (error) {
      setProblem(error.message);
      setBusy(false);
    }
  };

  if (!code && !salt) {
    return <Banner status="info" title="Your password isn’t set yet" description="Open your setup link to choose one." />;
  }
  const status = problem ? { type: 'error', message: problem } : undefined;
  return (
    <form className="admin-signin" onSubmit={submit}>
      <h1>{code ? 'Choose your password' : 'Sign in to add projects'}</h1>
      <input type="text" name="username" autoComplete="username" value="tobithedev" readOnly hidden />
      <TextInput
        type="password"
        label="Password"
        description={code ? `${MIN_PASSWORD} characters or more, and not one you use anywhere else.` : undefined}
        autoComplete={code ? 'new-password' : 'current-password'}
        value={password}
        onChange={setPassword}
        status={code ? undefined : status}
        width="100%"
      />
      {code && (
        <TextInput type="password" label="Type it again" autoComplete="new-password" value={repeat} onChange={setRepeat} status={status} width="100%" />
      )}
      <Button type="submit" variant="primary" size="lg" label={code ? 'Save password' : 'Sign in'} isLoading={busy} />
    </form>
  );
};

const Manager = ({ onSignedOut }) => {
  const [saved, setSaved] = useState(null); // what the back end holds: { projects, version }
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
    const uploads = Object.values(pictures).filter((p) => !p.uploaded && used.has(p.path));
    setBusy(true);
    setProblem('');
    setDone('');
    try {
      for (const { path, blob } of uploads) {
        await api(`pictures?path=${encodeURIComponent(path)}`, 'PUT', blob);
        setPictures((all) => ({ ...all, [path]: { ...all[path], uploaded: true } }));
      }
      const data = await api('projects', 'PUT', { projects: next, version: saved.version });
      setSaved(data);
      setProjects(data.projects);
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
    if (await publish(next, `${project.title} is published. It’s on your site now.`)) setEditing(null);
  };

  const move = (index, by) => {
    const next = [...projects];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setProjects(next);
  };

  const remove = async () => {
    const { slug, title } = removing;
    await publish(projects.filter((p) => p.slug !== slug), `${title} is removed from your site.`);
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
              <Button size="sm" variant="primary" label="Publish order" isLoading={busy} onClick={() => publish(projects, 'The new order is published.')} />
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
      <div className="admin-actions">
        <Button variant="ghost" label="Sign out" onClick={signOut} />
      </div>
      <AlertDialog
        isOpen={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.title ?? 'project'}?`}
        description="It will come off your site straight away."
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
          : <SignIn salt={session.salt} onSignedIn={check} />)}
      </main>
    </Theme>
  );
};

export default Admin;
