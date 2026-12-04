'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { BlogController } from '@/controllers/Blog.controller';
import type { Blog } from '@/models';
import styles from './AdminViews.module.css';

export function AdminBlogsView() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('RawFlower Atelier');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [tagsRaw, setTagsRaw] = useState('Popular, Fresh Flower');
  const [isPublished, setIsPublished] = useState(true);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const res = await BlogController.listBlogs(false);
    if (res.success && res.data) setBlogs(res.data);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setAuthor('RawFlower Atelier');
    setExcerpt('');
    setContent('');
    setTagsRaw('Popular, Fresh Flower');
    setIsPublished(true);
    setImageFile(undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const res = editingId
      ? await BlogController.updateBlog(
          editingId,
          { title, author, excerpt, content, tags, isPublished },
          imageFile
        )
      : await BlogController.createBlog(
          {
            title,
            author,
            excerpt,
            content,
            tags,
            isPublished,
            imageUrl: '/og-image.webp',
          },
          imageFile
        );

    if (!res.success) {
      setStatus(res.error ?? 'Gagal menyimpan artikel.');
      return;
    }
    setStatus(editingId ? 'Artikel diperbarui.' : 'Artikel dibuat.');
    reset();
    await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Manage Blogs</h1>
          <p className={styles.pageSubtitle}>View, Create, Edit, Delete Blog</p>
        </div>
      </div>

      <form className={styles.panelCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Title</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Author</span>
            <input
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Tags (comma separated)</span>
            <input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Cover Image (Cloudinary)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0])}
            />
          </label>
          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>Excerpt</span>
            <input
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>Content</span>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className={styles.textarea}
            />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem' }}>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span>Published</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId ? 'Update Blog' : 'Create Blog'}
          </button>
          {editingId && (
            <button type="button" className={styles.secondaryBtn} onClick={reset}>
              Cancel
            </button>
          )}
        </div>
        {status && <p style={{ fontSize: 12, marginTop: 10 }}>{status}</p>}
      </form>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Cover</th>
              <th>Title</th>
              <th>Author</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((b) => (
              <tr key={b.id}>
                <td>
                  <img src={b.imageUrl || '/og-image.webp'} alt={b.title} className={styles.thumb} />
                </td>
                <td>{b.title}</td>
                <td>{b.author}</td>
                <td>{b.isPublished ? 'Published' : 'Draft'}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setEditingId(b.id);
                      setTitle(b.title);
                      setAuthor(b.author);
                      setExcerpt(b.excerpt);
                      setContent(b.content);
                      setTagsRaw(b.tags.join(', '));
                      setIsPublished(b.isPublished);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={async () => {
                      await BlogController.deleteBlog(b.id);
                      await refresh();
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {blogs.length === 0 && (
              <tr>
                <td colSpan={5}>Belum ada artikel blog.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
