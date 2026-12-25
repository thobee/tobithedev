import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { FileInput } from '@astryxdesign/core/FileInput';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ArrowLeft, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { checkProject, slugify, STATUSES } from '../../shared/projects';
import { ProjectList, ProjectStack } from '../components/ProjectPanel';
import { preparePicture } from './pictures';

const COLORS = ['#ffd23f', '#ff6b2c', '#0b4f48', '#34d399', '#d9e6c8', '#c9d3ff', '#dcb07a', '#f6c3a5', '#17130f'];
const NO_PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><path fill="#fff" fill-opacity=".55" d="M0 0h1600v1000H0z"/></svg>')}`;

const ProjectForm = ({ project: initial, takenSlugs, pictures, addPicture, onPublish, onCancel, busy, problem }) => {
  const isNew = !initial.slug;
  const [project, setProject] = useState(initial);
  const [stack, setStack] = useState(initial.stack.join(', '));
  const [errors, setErrors] = useState({});
  const [pictureError, setPictureError] = useState('');
  const [preparing, setPreparing] = useState(false);
  const form = useRef(null);
  const dirty = project !== initial || stack !== initial.stack.join(', ');

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const clearError = (name) => setErrors((all) => ({ ...all, [name]: undefined }));
  const set = (field) => (value) => {
    clearError(field);
    setProject((p) => ({ ...p, [field]: value }));
  };
  const field = (name) => ({
    value: project[name],
    onChange: set(name),
    status: errors[name] ? { type: 'error', message: errors[name] } : undefined,
    width: '100%',
  });

  const upload = async (files, apply) => {
    if (!files.length) return;
    setPreparing(true);
    setPictureError('');
    try {
      const paths = [];
      for (const file of files) {
        const picture = await preparePicture(file, slugify(project.title).slice(0, 30).replace(/-+$/, ''));
        addPicture(picture);
        paths.push(picture.path);
      }
      setProject((p) => apply(p, paths));
      clearError('cover');
    } catch (error) {
      setPictureError(error.message);
    }
    setPreparing(false);
  };

  const submit = (event) => {
    event.preventDefault();
    const slug = isNew ? slugify(project.title) : project.slug;
    const result = checkProject({ ...project, slug, stack: stack.split(',') });
    if (isNew && takenSlugs.includes(slug)) result.errors.title = 'You already have a project with this name.';
    setErrors(result.errors);
    if (Object.keys(result.errors).length === 0) return onPublish(result.project);
    // Go to the first box that needs fixing, once it has been marked.
    requestAnimationFrame(() => {
      const wrong = form.current?.querySelector('[aria-invalid="true"]');
      wrong?.focus({ preventScroll: true });
      (wrong ?? form.current)?.scrollIntoView({ block: 'center' });
    });
  };

  const shown = (path) => pictures[path]?.preview ?? path;
  const wrong = Object.values(errors).filter(Boolean).length;
  const leave = () => (!dirty || window.confirm('Leave without publishing? Your changes will be lost.')) && onCancel();
  const sample = {
    ...project,
    slug: 'preview',
    title: project.title || 'Project name',
    tagline: project.tagline || 'What it is, in one line',
    cover: project.cover ? shown(project.cover) : NO_PICTURE,
    gallery: project.gallery.map(shown),
  };

  return (
    <form className="editor" ref={form} onSubmit={submit} noValidate>
      <div className="editor-head">
        <button type="button" className="editor-back" onClick={leave}><ArrowLeft size={18} aria-hidden /> Your projects</button>
        <h1>{isNew ? 'Add a project' : `Edit ${initial.title}`}</h1>
      </div>

      <div className="editor-fields">
      <fieldset>
        <legend>The basics</legend>
        <TextInput size="lg" label="Name" isRequired {...field('title')} />
        <TextInput size="lg" label="What it is, in one line" isRequired placeholder="Find and save homes for rent" {...field('tagline')} />
        <div className="pair">
          <Selector size="lg" label="Status" options={STATUSES} {...field('status')} />
          <TextInput size="lg" label="Year" inputMode="numeric" {...field('year')} />
        </div>
        <TextInput size="lg" label="Link to the live site" isOptional type="url" placeholder="https://" {...field('link')} />
        <Switch label="Show large on the home page" description="Off puts it in the small list under the large ones." value={project.featured} onChange={set('featured')} />
      </fieldset>

      <fieldset>
        <legend>Pictures</legend>
        {project.cover && <img className="cover" src={shown(project.cover)} alt="Main picture" style={{ background: project.color }} />}
        <FileInput
          mode="dropzone"
          label={project.cover ? 'Change the main picture' : 'Main picture'}
          description="A wide screenshot of the first screen works best."
          accept="image/*"
          value={null}
          isLoading={preparing}
          onChange={(file) => {
            if (!file) return;
            clearError('cover');
            upload([file], (p, [cover]) => ({ ...p, cover }));
          }}
          status={errors.cover ? { type: 'error', message: errors.cover } : undefined}
          width="100%"
        />
        <div className="colors" role="group" aria-labelledby="colors-label">
          <span id="colors-label">Colour behind the picture</span>
          {COLORS.map((color) => (
            <button key={color} type="button" style={{ background: color }} aria-label={`Use ${color}`} aria-pressed={project.color === color} onClick={() => set('color')(color)} />
          ))}
          <label>
            <input type="color" value={project.color} onChange={(e) => set('color')(e.target.value)} />
            Pick another
          </label>
        </div>
        {project.gallery.length > 0 && (
          <ul className="gallery">
            {project.gallery.map((path, i) => (
              <li key={path}>
                <img src={shown(path)} alt={`Extra picture ${i + 1}`} />
                <button type="button" aria-label={`Remove picture ${i + 1}`} title="Remove" onClick={() => set('gallery')(project.gallery.filter((p) => p !== path))}><X size={16} aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
        <FileInput
          mode="dropzone"
          label="More pictures"
          description="Up to 8. The last one also shows on the home page if the project is large."
          isOptional
          isMultiple
          accept="image/*"
          value={null}
          isLoading={preparing}
          onChange={(files) => upload([files ?? []].flat(), (p, paths) => ({ ...p, gallery: [...p.gallery, ...paths] }))}
          status={errors.gallery ? { type: 'error', message: errors.gallery } : undefined}
          width="100%"
        />
        {pictureError && <Banner status="error" title={pictureError} />}
      </fieldset>

      <fieldset>
        <legend>The story</legend>
        <p className="hint">Leave any of these empty and that part won’t show on the page.</p>
        <TextArea label="The problem" description="Who had it, and what was it costing them?" rows={4} {...field('problem')} />
        <TextArea label="What you built" description="One thing per line. Each line becomes a point." rows={6} {...field('built')} />
        <TextArea label="How it went" description="What was hard, what you changed, what you learned. Leave a blank line between paragraphs." rows={9} {...field('journey')} />
        <TextArea label="Where it stands" description="The result, or what comes next." rows={3} {...field('outcome')} />
        <TextInput size="lg" label="Made with" description="Separate each tool with a comma." placeholder="React, Node.js, MongoDB" value={stack} onChange={(value) => { clearError('stack'); setStack(value); }} status={errors.stack ? { type: 'error', message: errors.stack } : undefined} width="100%" />
      </fieldset>
      </div>

      <aside className="editor-preview">
        <h2>How it will look</h2>
        <p>{project.featured ? 'Large, on the home page' : 'Small, in the list'}</p>
        <div className={project.featured ? 'sample' : 'sample sample-row'} inert>
          {project.featured ? <ProjectStack projects={[sample]} /> : <ProjectList projects={[sample]} />}
        </div>
      </aside>

      <div className="editor-bar">
        <p role="status" className={problem || wrong ? 'wrong' : undefined}>
          {problem || (wrong && `Fix ${wrong === 1 ? 'one box' : `${wrong} boxes`} first`) || (dirty ? 'Not published yet' : 'No changes yet')}
        </p>
        <Button size="lg" variant="ghost" label="Cancel" isDisabled={busy} onClick={leave} />
        <Button type="submit" variant="primary" size="lg" label={isNew ? 'Publish project' : 'Publish changes'} isLoading={busy} isDisabled={preparing || (!isNew && !dirty)} />
      </div>
    </form>
  );
};

export default ProjectForm;
