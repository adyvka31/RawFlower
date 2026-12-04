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
import { CategoryController } from '@/controllers/Category.controller';
import { slugify } from '@/lib/format';
import type { Category } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

type CategoryTab = 'all' | 'popular' | 'regular';

export function AdminCategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [isPopular, setIsPopular] = useState(false);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCategories = async () => {
    setIsLoading(true);
    const res = await CategoryController.listCategories();
    setCategories(res.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  const popularCount = useMemo(
    () => categories.filter((c) => c.isPopular).length,
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return categories.filter((category) => {
      if (activeTab === 'popular' && !category.isPopular) return false;
      if (activeTab === 'regular' && category.isPopular) return false;
      if (!q) return true;
      return [category.name, category.slug, category.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [categories, activeTab, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setIsPopular(false);
    setExistingImageUrl('');
    setImageFile(null);
  };

  const openCreateForm = () => {
    resetForm();
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description ?? '');
    setIsPopular(Boolean(category.isPopular));
    setExistingImageUrl(category.imageUrl ?? '');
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
      name,
      slug: slug || slugify(name),
      description,
      isPopular,
      ...(editingId && existingImageUrl ? { imageUrl: existingImageUrl } : {}),
    };

    const result = editingId
      ? await CategoryController.updateCategory(
          editingId,
          payload,
          imageFile ?? undefined
        )
      : await CategoryController.createCategory(
          payload,
          imageFile ?? undefined
        );

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Kategori "${name}" berhasil diperbarui.`
          : `Kategori "${name}" berhasil ditambahkan.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadCategories();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan kategori.');
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`Hapus kategori "${category.name}"?`)) return;
    const result = await CategoryController.deleteCategory(category.id);
    if (result.success) {
      setStatusMessage(`Kategori "${category.name}" telah dihapus.`);
      await loadCategories();
    } else {
      setStatusMessage(result.error || 'Gagal menghapus kategori.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* Khayae-style Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('all')}
        >
          Semua Kategori ({categories.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'popular' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('popular')}
        >
          Popular ({popularCount})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'regular' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('regular')}
        >
          Reguler ({categories.length - popularCount})
        </button>
      </div>

      {/* Collapsible Create / Edit Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId ? `Edit Kategori: ${name}` : 'Tambah Kategori Baru'}
              </h2>
              <p className={styles.tableCardSub}>
                Atur nama kategori, slug URL, gambar sampul, dan status popularitas.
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
              <label className={styles.label}>Nama Kategori</label>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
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
              <label className={styles.label}>Upload Gambar Kategori</label>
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
                    alt={name}
                    className={styles.itemThumb}
                  />
                  <span className={styles.itemSecondary}>Gambar tersimpan saat ini</span>
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Penempatan Homepage</label>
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
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                />
                <span>Tandai sebagai Kategori Populer</span>
              </label>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Deskripsi Singkat</label>
              <textarea
                className={styles.textarea}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
                : 'Simpan Kategori'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Kategori Buket</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredCategories.length} dari {categories.length} kategori
              {statusMessage ? ` • ${statusMessage}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && categories.length === 0}
              onSynced={loadCategories}
              onMessage={setStatusMessage}
            />
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadCategories}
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
              Tambah Kategori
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
                placeholder="Cari nama kategori, slug, atau deskripsi..."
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
          <p className={styles.statusMessage}>Memuat kategori...</p>
        ) : filteredCategories.length === 0 ? (
          <p className={styles.statusMessage}>Belum ada kategori yang cocok.</p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Kategori</th>
                  <th>Slug</th>
                  <th>Deskripsi</th>
                  <th>Popular</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className={styles.tdItemCell}>
                        {category.imageUrl ? (
                          <img
                            src={category.imageUrl}
                            alt={category.name}
                            className={styles.itemThumb}
                          />
                        ) : (
                          <div className={styles.listAvatarCircle}>
                            {category.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <p className={styles.itemPrimary}>{category.name}</p>
                      </div>
                    </td>
                    <td>
                      <span className={styles.itemSecondary}>/{category.slug}</span>
                    </td>
                    <td>{category.description || '-'}</td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          category.isPopular ? styles.badgeBrown : styles.badgeGray
                        }`}
                      >
                        {category.isPopular ? 'Popular' : 'Reguler'}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit kategori"
                        onClick={() => handleEdit(category)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus kategori"
                        onClick={() => handleDelete(category)}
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
