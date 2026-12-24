import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { FileInput } from '@astryxdesign/core/FileInput';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useEffect, useState } from 'react';
import { checkProject, slugify, STATUSES } from '../../shared/projects';
import { preparePicture } from './pictures';

const ProjectForm = ({ project: initial, takenSlugs, pictures, addPicture, onPublish, onCancel, busy, problem }) => {
  const isNew = !initial.slug;
  const [project, setProject] = useState(initial);
  const [stack, setStack] = useState(initial.stack.join(', '));
  const [errors, setErrors] = useState({});
  const [pictureError, setPictureError] = useState('');
  const [preparing, setPreparing] = useState(false);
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
    if (Object.keys(result.errors).length === 0) onPublish(result.project);
  };

  const shown = (path) => pictures[path]?.preview ?? path;
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <h1>{isNew ? 'Add a project' : `Edit ${initial.title}`}</h1>

      <fieldset>
        <legend>The basics</legend>
        <TextInput label="Name" isRequired {...field('title')} />
        <TextInput label="What it is, in one line" isRequired placeholder="Find and save homes for rent" {...field('tagline')} />
        <div className="admin-pair">
          <Selector label="Status" options={STATUSES} {...field('status')} />
          <TextInput label="Year" inputMode="numeric" {...field('year')} />
        </div>
        <TextInput label="Link to the live site" isOptional type="url" placeholder="https://" {...field('link')} />
        <Switch label="Show large on the home page" value={project.featured} onChange={set('featured')} />
      </fieldset>

      <fieldset>
        <legend>Pictures</legend>
        {project.cover && <img className="admin-cover" src={shown(project.cover)} alt="Main picture" style={{ background: project.color }} />}
        <FileInput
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
        <label className="admin-color">
          <input type="color" value={project.color} onChange={(e) => set('color')(e.target.value)} />
          Colour behind the picture
        </label>
        {project.gallery.length > 0 && (
          <ul className="admin-gallery">
            {project.gallery.map((path, i) => (
              <li key={path}>
                <img src={shown(path)} alt={`Extra picture ${i + 1}`} />
                <Button size="sm" variant="ghost" label={`Remove picture ${i + 1}`} onClick={() => set('gallery')(project.gallery.filter((p) => p !== path))}>Remove</Button>
              </li>
            ))}
          </ul>
        )}
        <FileInput
          label="More pictures"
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
        <p className="admin-note">Leave any of these empty and that part won’t show on the page.</p>
        <TextArea label="The problem" description="Who had it, and what was it costing them?" rows={4} {...field('problem')} />
        <TextArea label="What you built" description="One thing per line. Each line becomes a point." rows={6} {...field('built')} />
        <TextArea label="How it went" description="What was hard, what you changed, what you learned. Leave a blank line between paragraphs." rows={9} {...field('journey')} />
        <TextArea label="Where it stands" description="The result, or what comes next." rows={3} {...field('outcome')} />
        <TextInput label="Made with" description="Separate each tool with a comma." placeholder="React, Node.js, MongoDB" value={stack} onChange={(value) => { clearError('stack'); setStack(value); }} status={errors.stack ? { type: 'error', message: errors.stack } : undefined} width="100%" />
      </fieldset>

      {hasErrors && <Banner status="error" title="Some boxes need fixing before this can go live." />}
      {problem && <Banner status="error" title={problem} />}
      <div className="admin-actions">
        <Button type="submit" variant="primary" size="lg" label={isNew ? 'Publish project' : 'Publish changes'} isLoading={busy} isDisabled={preparing} />
        <Button size="lg" variant="ghost" label="Cancel" isDisabled={busy} onClick={() => (!dirty || window.confirm('Leave without publishing? Your changes will be lost.')) && onCancel()} />
      </div>
    </form>
  );
};

export default ProjectForm;
