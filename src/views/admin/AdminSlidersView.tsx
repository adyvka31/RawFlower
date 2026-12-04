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
import { SliderController } from '@/controllers/Slider.controller';
import type { Slider } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

type SliderTab = 'all' | 'active' | 'inactive';

export function AdminSlidersView() {
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeTab, setActiveTab] = useState<SliderTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaLink, setCtaLink] = useState('/products');
  const [order, setOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSliders = async () => {
    setIsLoading(true);
    const res = await SliderController.listSliders();
    setSliders(res.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadSliders();
  }, []);

  const activeCount = useMemo(
    () => sliders.filter((s) => s.isActive).length,
    [sliders]
  );

  const filteredSliders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sliders.filter((slider) => {
      if (activeTab === 'active' && !slider.isActive) return false;
      if (activeTab === 'inactive' && slider.isActive) return false;
      if (!q) return true;
      return [slider.title, slider.subtitle, slider.ctaLabel, slider.ctaLink]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [sliders, activeTab, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setCtaLabel('');
    setCtaLink('/products');
    setOrder(String(sliders.length + 1));
    setIsActive(true);
    setExistingImageUrl('');
    setImageFile(null);
  };

  const openCreateForm = () => {
    resetForm();
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (slider: Slider) => {
    setEditingId(slider.id);
    setTitle(slider.title);
    setSubtitle(slider.subtitle ?? '');
    setCtaLabel(slider.ctaLabel ?? '');
    setCtaLink(slider.ctaLink ?? '/products');
    setOrder(String(slider.order));
    setIsActive(slider.isActive);
    setExistingImageUrl(slider.imageUrl);
    setImageFile(null);
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingId && !imageFile) {
      setStatusMessage('Pilih gambar slider terlebih dahulu sebelum menyimpan.');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('');

    const payload = {
      title,
      subtitle,
      ctaLabel: ctaLabel.trim() || undefined,
      ctaLink: ctaLink.trim() || undefined,
      order: Number(order) || 1,
      isActive,
      imageUrl: existingImageUrl,
    };

    const result = editingId
      ? await SliderController.updateSlider(
          editingId,
          payload,
          imageFile ?? undefined
        )
      : await SliderController.createSlider(payload, imageFile ?? undefined);

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Slider "${title}" berhasil diperbarui.`
          : `Slider "${title}" berhasil ditambahkan.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadSliders();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan slider.');
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (slider: Slider) => {
    if (!window.confirm(`Hapus slider "${slider.title}"?`)) return;
    const result = await SliderController.deleteSlider(slider.id);
    if (result.success) {
      setStatusMessage(`Slider "${slider.title}" telah dihapus.`);
      await loadSliders();
    } else {
      setStatusMessage(result.error || 'Gagal menghapus slider.');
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
          Semua Slider ({sliders.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'active' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('active')}
        >
          Aktif ({activeCount})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'inactive' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('inactive')}
        >
          Nonaktif ({sliders.length - activeCount})
        </button>
      </div>

      {/* Collapsible Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId ? `Edit Slider: ${title}` : 'Tambah Banner Slider Baru'}
              </h2>
              <p className={styles.tableCardSub}>
                Atur judul headline, subjudul, gambar banner homepage, dan tombol CTA.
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
              <label className={styles.label}>Judul Slider</label>
              <input
                className={styles.input}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Urutan Tampil</label>
              <input
                type="number"
                className={styles.input}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                min={1}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Label Tombol CTA (Opsional)</label>
              <input
                className={styles.input}
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Shop Collection"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Link Tujuan CTA</label>
              <input
                className={styles.input}
                value={ctaLink}
                onChange={(e) => setCtaLink(e.target.value)}
                placeholder="/products"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Upload Banner Slider</label>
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
                  <span className={styles.itemSecondary}>Banner tersimpan saat ini</span>
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Visibilitas</label>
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
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span>Tampilkan slider di homepage</span>
              </label>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Subjudul / Deskripsi Singkat</label>
              <textarea
                className={styles.textarea}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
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
                : 'Simpan Slider'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Banner &amp; Slider</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredSliders.length} dari {sliders.length} slider
              {statusMessage ? ` • ${statusMessage}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && sliders.length === 0}
              onSynced={loadSliders}
              onMessage={setStatusMessage}
            />
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadSliders}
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
              Tambah Slider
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
                placeholder="Cari judul slider, subtitle, atau CTA..."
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
          <p className={styles.statusMessage}>Memuat slider...</p>
        ) : filteredSliders.length === 0 ? (
          <p className={styles.statusMessage}>Belum ada slider yang cocok.</p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Banner &amp; Judul</th>
                  <th>Urutan</th>
                  <th>CTA Tujuan</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredSliders.map((slider) => (
                  <tr key={slider.id}>
                    <td>
                      <div className={styles.tdItemCell}>
                        {slider.imageUrl ? (
                          <img
                            src={slider.imageUrl}
                            alt={slider.title}
                            className={styles.itemThumb}
                          />
                        ) : (
                          <div className={styles.listAvatarCircle}>SL</div>
                        )}
                        <div>
                          <p className={styles.itemPrimary}>{slider.title}</p>
                          <p className={styles.itemSecondary}>
                            {slider.subtitle || 'Tanpa subjudul'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>#{slider.order}</td>
                    <td>
                      <span className={styles.itemSecondary}>
                        {slider.ctaLabel || '-'} ({slider.ctaLink || '/'})
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          slider.isActive ? styles.badgeGreen : styles.badgeGray
                        }`}
                      >
                        {slider.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit slider"
                        onClick={() => handleEdit(slider)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus slider"
                        onClick={() => handleDelete(slider)}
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
