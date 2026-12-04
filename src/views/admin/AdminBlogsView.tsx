'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BlogController } from '@/controllers/Blog.controller';
import { formatDate, slugify } from '@/lib/format';
import type { Blog } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

type BlogTab = 'all' | 'published' | 'draft';

export function AdminBlogsView() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeTab, setActiveTab] = useState<BlogTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [author, setAuthor] = useState('RawFlower Editorial');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('flowers, care');
  const [isPublished, setIsPublished] = useState(true);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadBlogs = async () => {
    setIsLoading(true);
    const res = await BlogController.listBlogs(false);
    setBlogs(res.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadBlogs();
  }, []);

  const publishedCount = useMemo(
    () => blogs.filter((b) => b.isPublished).length,
    [blogs]
  );

  const filteredBlogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return blogs.filter((blog) => {
      if (activeTab === 'published' && !blog.isPublished) return false;
      if (activeTab === 'draft' && blog.isPublished) return false;
      if (!q) return true;
      return [blog.title, blog.slug, blog.author, blog.excerpt, ...blog.tags]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [blogs, activeTab, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setAuthor('RawFlower Editorial');
    setExcerpt('');
    setContent('');
    setTagsText('flowers, care');
    setIsPublished(true);
    setExistingImageUrl('');
    setImageFile(null);
  };

  const openCreateForm = () => {
    resetForm();
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (blog: Blog) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setSlug(blog.slug);
    setAuthor(blog.author);
    setExcerpt(blog.excerpt);
    setContent(blog.content);
    setTagsText(blog.tags.join(', '));
    setIsPublished(blog.isPublished);
    setExistingImageUrl(blog.imageUrl);
    setImageFile(null);
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('');

    const payload = {
      title,
      slug: slug || slugify(title),
      author,
      excerpt,
      content,
      tags: tagsText
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      isPublished,
      imageUrl: existingImageUrl,
    };

    const result = editingId
      ? await BlogController.updateBlog(
          editingId,
          payload,
          imageFile ?? undefined
        )
      : await BlogController.createBlog(payload, imageFile ?? undefined);

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Artikel "${title}" berhasil diperbarui.`
          : `Artikel "${title}" berhasil dipublikasikan.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadBlogs();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan artikel blog.');
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (blog: Blog) => {
    if (!window.confirm(`Hapus artikel "${blog.title}"?`)) return;
    const result = await BlogController.deleteBlog(blog.id);
    if (result.success) {
      setStatusMessage(`Artikel "${blog.title}" telah dihapus.`);
      await loadBlogs();
    } else {
      setStatusMessage(result.error || 'Gagal menghapus artikel.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('all')}
        >
          Semua Artikel ({blogs.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'published' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('published')}
        >
          Published ({publishedCount})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'draft' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('draft')}
        >
          Draft ({blogs.length - publishedCount})
        </button>
      </div>

      {/* Collapsible Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId ? `Edit Artikel: ${title}` : 'Tulis Artikel Blog Baru'}
              </h2>
              <p className={styles.tableCardSub}>
                Terbitkan cerita editorial floral, panduan merangkai, atau tips perawatan bunga.
              </p>
            </div>
            <button
              type="button"
              className={styles.actionIconBtn}
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
              aria-label="Tutup form"
            >
              <X size={16} />
            </button>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Judul Artikel</label>
              <input
                className={styles.input}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugify(e.target.value));
                }}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Slug URL</label>
              <input
                className={styles.input}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Penulis</label>
              <input
                className={styles.input}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Tags (pisahkan dengan koma)</label>
              <input
                className={styles.input}
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Gambar Cover Artikel</label>
              <input
                type="file"
                accept="image/*"
                className={styles.input}
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
              {existingImageUrl && !imageFile && (
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img
                    src={existingImageUrl}
                    alt={title}
                    className={styles.itemThumb}
                  />
                  <span className={styles.itemSecondary}>Cover tersimpan saat ini</span>
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Status Publikasi</label>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  border: '1px solid #e6ded3',
                  borderRadius: 10,
                  background: '#fcfaf7',
                  fontSize: 13.5,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <span>Publikasikan ke halaman blog storefront</span>
              </label>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Ringkasan (Excerpt)</label>
              <textarea
                className={styles.textarea}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                required
              />
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Isi Artikel</label>
              <textarea
                className={styles.textarea}
                style={{ minHeight: 160 }}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.formFooterRow}>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              className={styles.btnSolid}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Menyimpan...'
                : editingId
                ? 'Simpan Perubahan'
                : 'Simpan Artikel'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Artikel Blog</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredBlogs.length} dari {blogs.length} artikel
              {statusMessage ? ` • ${statusMessage}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && blogs.length === 0}
              onSynced={loadBlogs}
              onMessage={setStatusMessage}
            />
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadBlogs}
              disabled={isLoading}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
            <button
              type="button"
              className={styles.btnSolid}
              onClick={openCreateForm}
            >
              <Plus size={16} />
              Tulis Artikel
            </button>
          </div>
        </div>

        <div className={styles.tableFiltersBar}>
          <div className={styles.filterGroupLeft}>
            <div className={styles.searchInputWrap}>
              <Search size={16} color="#9e9087" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari judul, penulis, tag, atau ringkasan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {(searchTerm || activeTab !== 'all') && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => {
                  setSearchTerm('');
                  setActiveTab('all');
                }}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat artikel blog...</p>
        ) : filteredBlogs.length === 0 ? (
          <p className={styles.statusMessage}>Belum ada artikel yang cocok.</p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Artikel</th>
                  <th>Penulis</th>
                  <th>Tags</th>
                  <th>Diperbarui</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredBlogs.map((blog) => (
                  <tr key={blog.id}>
                    <td>
                      <div className={styles.tdItemCell}>
                        {blog.imageUrl ? (
                          <img
                            src={blog.imageUrl}
                            alt={blog.title}
                            className={styles.itemThumb}
                          />
                        ) : (
                          <div className={styles.listAvatarCircle}>BL</div>
                        )}
                        <div>
                          <p className={styles.itemPrimary}>{blog.title}</p>
                          <p className={styles.itemSecondary}>/{blog.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td>{blog.author}</td>
                    <td>
                      <span className={styles.itemSecondary}>
                        {blog.tags.join(', ') || '-'}
                      </span>
                    </td>
                    <td>{formatDate(blog.updatedAt || blog.createdAt)}</td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          blog.isPublished ? styles.badgeGreen : styles.badgeGray
                        }`}
                      >
                        {blog.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit artikel"
                        onClick={() => handleEdit(blog)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus artikel"
                        onClick={() => handleDelete(blog)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
