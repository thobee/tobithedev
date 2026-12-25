import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { FileInput } from '@astryxdesign/core/FileInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ArrowLeft, Bold, Heading2, Image, Link2, List, Quote } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { toHtml } from '../../shared/markdown';
import { checkPost, minutesFor, PICTURE_HINT } from '../../shared/posts';
import { slugify } from '../../shared/projects';
import { SITE_URL } from '../site';
import { preparePicture } from './pictures';

const NONE = 'No project';

// Each button wraps the chosen words, or puts in example words that are ready to be typed over.
const FORMATS = [
  ['Heading', <Heading2 size={18} aria-hidden />, '## ', '', 'Heading', true],
  ['Bold', <Bold size={18} aria-hidden />, '**', '**', 'important words'],
  ['Link', <Link2 size={18} aria-hidden />, '[', '](https://)', 'words to click'],
  ['List', <List size={18} aria-hidden />, '- ', '', 'First point', true],
  ['Quote', <Quote size={18} aria-hidden />, '> ', '', 'Something worth repeating', true],
];

const PostForm = ({ post: initial, projects, pictures, addPicture, onSave, onCancel, busy, problem }) => {
  const isNew = !initial.version;
  const [post, setPost] = useState(initial);
  const [ownSlug, setOwnSlug] = useState(false);
  const [errors, setErrors] = useState({});
  const [pictureError, setPictureError] = useState('');
  const [preparing, setPreparing] = useState(false);
  const form = useRef(null);
  const text = useRef(null);
  const dirty = post !== initial;
  const slug = isNew && !ownSlug ? slugify(post.title) : post.slug;

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (name) => (value) => {
    setErrors((all) => ({ ...all, [name]: undefined }));
    setPost((p) => ({ ...p, [name]: value }));
  };
  const field = (name) => ({
    value: post[name],
    onChange: set(name),
    status: errors[name] ? { type: 'error', message: errors[name] } : undefined,
    width: '100%',
  });

  /** Puts `before + words + after` at the cursor and selects the words. */
  const insert = (before, after, example, ownLine) => {
    const { selectionStart: start, selectionEnd: end } = text.current;
    const words = post.body.slice(start, end) || example;
    const gap = ownLine && start > 0 && post.body[start - 1] !== '\n' ? '\n\n' : '';
    const from = start + gap.length + before.length;
    flushSync(() => set('body')(post.body.slice(0, start) + gap + before + words + after + post.body.slice(end)));
    text.current.focus();
    text.current.setSelectionRange(from, from + words.length);
  };

  const upload = async (file, place) => {
    if (!file) return;
    setPreparing(true);
    setPictureError('');
    try {
      const picture = await preparePicture(file, slug.slice(0, 40).replace(/-+$/, ''), 'blog');
      addPicture(picture);
      place(picture.path);
    } catch (error) {
      setPictureError(error.message);
    }
    setPreparing(false);
  };

  const save = (draft) => {
    const result = checkPost({ ...post, slug, draft });
    setErrors(result.errors);
    if (Object.keys(result.errors).length === 0) return onSave(result.post);
    // Go to the first box that needs fixing, once it has been marked.
    requestAnimationFrame(() => {
      const wrong = form.current?.querySelector('[aria-invalid="true"]');
      wrong?.focus({ preventScroll: true });
      (wrong ?? form.current)?.scrollIntoView({ block: 'center' });
    });
  };

  const html = useMemo(() => Object.values(pictures).reduce((all, p) => all.replaceAll(p.path, p.preview), toHtml(post.body)), [post.body, pictures]);
  const wrong = Object.values(errors).filter(Boolean).length;
  const leave = () => (!dirty || window.confirm('Leave without saving? Your changes will be lost.')) && onCancel();
  const state = initial.draft ? 'Draft, only you can see it' : 'On your site';

  return (
    <form className="editor editor-post" ref={form} onSubmit={(event) => { event.preventDefault(); save(false); }} noValidate>
      <div className="editor-head">
        <button type="button" className="editor-back" onClick={leave}><ArrowLeft size={18} aria-hidden /> Your blog</button>
        <h1>{isNew ? 'Write a post' : 'Edit post'}</h1>
      </div>

      <div className="editor-fields">
        <fieldset>
          <legend>The post</legend>
          <TextInput size="lg" label="Title" isRequired placeholder="How much does a website cost in Nigeria?" description="Use the words your customer would type into Google." {...field('title')} />
          <div className="write">
            <div className="write-tools" role="toolbar" aria-label="Format">
              {FORMATS.map(([name, icon, ...how]) => (
                <button key={name} type="button" className="tool" aria-label={name} title={name} onClick={() => insert(...how)}>{icon}</button>
              ))}
              <label className="tool write-picture" title="Picture">
                <Image size={18} aria-hidden /><span>{preparing ? 'Adding…' : 'Picture'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={preparing}
                  aria-label="Add a picture to the post"
                  onChange={(e) => { upload(e.target.files[0], (path) => insert('![', `](${path})`, PICTURE_HINT, true)); e.target.value = ''; }}
                />
              </label>
            </div>
            <TextArea ref={text} label="Your words" description="Leave an empty line between paragraphs." rows={20} {...field('body')} />
          </div>
          {pictureError && <Banner status="error" title={pictureError} />}
        </fieldset>

        <fieldset>
          <legend>On Google and when shared</legend>
          <TextArea
            label="Short description"
            description={`One or two sentences on what the reader gets. ${post.description.length} of about 155 characters.`}
            rows={3}
            {...field('description')}
          />
          {isNew ? (
            <TextInput size="lg" label="Web address" description="Made from the title. Keep it short. It can’t change after you save." {...field('slug')} value={slug} onChange={(value) => { setOwnSlug(true); set('slug')(value); }} />
          ) : <p className="hint">Web address: /blog/{slug}</p>}
          {post.cover && <img className="cover" src={pictures[post.cover]?.preview ?? post.cover} alt="Main picture" />}
          <FileInput
            mode="dropzone"
            label={post.cover ? 'Change the main picture' : 'Main picture'}
            description="Shows at the top of the post, and when someone shares the link."
            isOptional
            accept="image/*"
            value={null}
            isLoading={preparing}
            onChange={(file) => upload(file, set('cover'))}
            status={errors.cover ? { type: 'error', message: errors.cover } : undefined}
            width="100%"
          />
          {post.cover && <Button variant="ghost" label="Take the main picture off" onClick={() => set('cover')('')} />}
          <Selector
            size="lg"
            label="Project to show at the end"
            description="Sends the reader to proof that you can do it."
            options={[{ value: '', label: NONE }, ...projects.map((p) => ({ value: p.slug, label: p.title }))]}
            {...field('project')}
          />
        </fieldset>
      </div>

      <aside className="editor-preview">
        <h2>On Google</h2>
        <div className="google">
          <span>{SITE_URL.replace('https://', '')} › blog › {slug || 'your-post'}</span>
          <strong>{post.title || 'Your title'}</strong>
          <p>{post.description || 'Your short description shows here.'}</p>
        </div>
        <h2>On your site</h2>
        <article className="paper" tabIndex={0} aria-label="Preview of the post">
          <h1>{post.title || 'Your title'}</h1>
          <p className="post-facts">{minutesFor(post.body)} min read</p>
          <div className="prose" dangerouslySetInnerHTML={{ __html: html || '<p>Your words show here as you type.</p>' }} />
        </article>
      </aside>

      <div className="editor-bar">
        <p role="status" className={problem || wrong ? 'wrong' : undefined}>
          {problem || (wrong && `Fix ${wrong === 1 ? 'one box' : `${wrong} boxes`} first`) || (dirty ? 'Not saved yet' : isNew ? 'Nothing written yet' : state)}
        </p>
        <Button size="lg" variant="ghost" label={initial.draft ? 'Save draft' : 'Take off site'} isDisabled={busy || preparing || (initial.draft && !dirty)} onClick={() => save(true)} />
        <Button type="submit" variant="primary" size="lg" label={initial.draft ? 'Publish post' : 'Publish changes'} isLoading={busy} isDisabled={preparing || (!dirty && (isNew || !initial.draft))} />
      </div>
    </form>
  );
};

export default PostForm;
