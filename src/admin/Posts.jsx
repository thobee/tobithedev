import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { readableDate } from '../../shared/blog';
import { emptyPost } from '../../shared/posts';
import useProjects from '../lib/useProjects';
import api from './api';
import PostForm from './PostForm';
import uploadPictures from './uploadPictures';

const Posts = ({ bar }) => {
  const { projects } = useProjects();
  const [posts, setPosts] = useState(null);
  const [pictures, setPictures] = useState({}); // pictures added in this visit, by path
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [done, setDone] = useState(null); // { message, slug, undo }

  useEffect(() => {
    api('posts').then((data) => setPosts(data.posts), (error) => setProblem(error.message));
  }, []);

  /** Runs one change against the back end and says how it went. */
  const run = async (change, result) => {
    setBusy(true);
    setProblem('');
    setDone(null);
    try {
      const value = await change();
      setDone(result);
      return value;
    } catch (error) {
      setProblem(error.message);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const put = async (post, version) => {
    await uploadPictures(pictures, setPictures, (path) => post.cover === path || post.body.includes(path));
    const { post: saved } = await api('posts', 'PUT', { post, version });
    setPosts((all) => [saved, ...all.filter((p) => p.slug !== saved.slug)]);
    return saved;
  };
  const open = (post) => { setDone(null); setProblem(''); setEditing(post); window.scrollTo(0, 0); };
  const close = () => { setEditing(null); setProblem(''); window.scrollTo(0, 0); };

  if (editing) {
    const save = async (post) => {
      const message = post.draft
        ? `“${post.title}” is saved as a draft. Only you can see it.`
        : `“${post.title}” is on your blog now.`;
      if (await run(() => put(post, editing.version), { message, slug: post.draft ? undefined : post.slug })) close();
    };
    return (
      <PostForm
        post={editing}
        projects={projects}
        pictures={pictures}
        addPicture={(p) => setPictures((all) => ({ ...all, [p.path]: p }))}
        onSave={save}
        onCancel={close}
        busy={busy}
        problem={problem}
      />
    );
  }

  const remove = async () => {
    const post = removing;
    await run(async () => {
      await api(`posts?slug=${post.slug}`, 'DELETE');
      setPosts((all) => all.filter((p) => p !== post));
    }, { message: `“${post.title}” is removed.`, undo: post });
    setRemoving(null);
  };

  const group = (title, text, items) => items.length > 0 && (
    <section className="group">
      <h2>{title}</h2>
      <p>{text}</p>
      <ul>
        {items.map((post) => (
          <li key={post.slug} className="item item-post">
            <div className="item-text">
              <h3>{post.title}</h3>
              <p>{post.draft ? `Last changed ${readableDate(post.updated)}` : `Published ${readableDate(post.published)}`}</p>
            </div>
            <div className="item-tools">
              <button type="button" className="tool tool-edit" onClick={() => open(post)} aria-label={`Edit ${post.title}`}><Pencil size={16} aria-hidden /> Edit</button>
              {!post.draft && <a className="tool" href={`/blog/${post.slug}`} target="_blank" rel="noopener" aria-label={`See ${post.title} on your site`} title="See it on your site"><ExternalLink size={18} aria-hidden /></a>}
              <button type="button" className="tool" aria-label={`Remove ${post.title}`} title="Remove" disabled={busy} onClick={() => setRemoving(post)}><Trash2 size={18} aria-hidden /></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <>
      {bar}
      <main className="desk" aria-busy={!posts && !problem}>
        <div className="desk-head">
          <div>
            <h1>Your blog</h1>
            <p>Write the answers your customers search for on Google.</p>
          </div>
          <Button variant="primary" size="lg" label="Write a post" icon={<Plus size={18} aria-hidden />} isDisabled={!posts} onClick={() => open(emptyPost())} />
        </div>
        {problem && <Banner status="error" title={problem} />}
        {posts && (
          <>
            {group('Drafts', 'Only you can see these.', posts.filter((p) => p.draft))}
            {group('On your site', 'Newest first, the same as visitors see.', posts.filter((p) => !p.draft).sort((a, b) => b.published.localeCompare(a.published)))}
            {posts.length === 0 && (
              <div className="group group-start">
                <h2>Not sure what to write?</h2>
                <p>Think of the last question a client asked before paying you. The answer is a good first post.</p>
              </div>
            )}
          </>
        )}
      </main>

      <div className="dock" role="status">
        {done && (
          <div className="note">
            <span>{done.message}</span>
            {done.undo && <button type="button" disabled={busy} onClick={() => run(() => put(done.undo), { message: 'It’s back.' })}>Undo</button>}
            {done.slug && <a href={`/blog/${done.slug}`} target="_blank" rel="noopener">See it</a>}
            <button type="button" aria-label="Close this message" onClick={() => setDone(null)}><X size={18} aria-hidden /></button>
          </div>
        )}
      </div>

      <AlertDialog
        isOpen={Boolean(removing)}
        onOpenChange={(isOpen) => !isOpen && setRemoving(null)}
        title="Remove this post?"
        description={`“${removing?.title}” will be gone${removing?.draft ? '' : ' from your site straight away'}. You can undo it right after.`}
        actionLabel="Remove post"
        isActionLoading={busy}
        onAction={remove}
      />
    </>
  );
};

export default Posts;
