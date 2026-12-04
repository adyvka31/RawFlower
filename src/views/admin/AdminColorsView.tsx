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
import { ColorController } from '@/controllers/Color.controller';
import type { PaperColor } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

type ColorTab = 'all' | 'available' | 'unavailable';

export function AdminColorsView() {
  const [colors, setColors] = useState<PaperColor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeTab, setActiveTab] = useState<ColorTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [hexCode, setHexCode] = useState('#e8d5c4');
  const [isAvailable, setIsAvailable] = useState(true);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadColors = async () => {
    setIsLoading(true);
    const res = await ColorController.listColors();
    setColors(res.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadColors();
  }, []);

  const availableCount = useMemo(
    () => colors.filter((c) => c.isAvailable).length,
    [colors]
  );

  const filteredColors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return colors.filter((color) => {
      if (activeTab === 'available' && !color.isAvailable) return false;
      if (activeTab === 'unavailable' && color.isAvailable) return false;
      if (!q) return true;
      return `${color.name} ${color.hexCode}`.toLowerCase().includes(q);
    });
  }, [colors, activeTab, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setHexCode('#e8d5c4');
    setIsAvailable(true);
    setExistingImageUrl('');
    setImageFile(null);
  };

  const openCreateForm = () => {
    resetForm();
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (color: PaperColor) => {
    setEditingId(color.id);
    setName(color.name);
    setHexCode(color.hexCode);
    setIsAvailable(color.isAvailable);
    setExistingImageUrl(color.imageUrl ?? '');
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
      hexCode,
      isAvailable,
      ...(editingId && existingImageUrl ? { imageUrl: existingImageUrl } : {}),
    };

    const result = editingId
      ? await ColorController.updateColor(
          editingId,
          payload,
          imageFile ?? undefined
        )
      : await ColorController.createColor(payload, imageFile ?? undefined);

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Warna kertas "${name}" berhasil diperbarui.`
          : `Warna kertas "${name}" berhasil ditambahkan.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadColors();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan warna kertas.');
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (color: PaperColor) => {
    if (!window.confirm(`Hapus warna kertas "${color.name}"?`)) return;
    const result = await ColorController.deleteColor(color.id);
    if (result.success) {
      setStatusMessage(`Warna "${color.name}" telah dihapus.`);
      await loadColors();
    } else {
      setStatusMessage(result.error || 'Gagal menghapus warna.');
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
          Semua Warna ({colors.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'available' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('available')}
        >
          Tersedia ({availableCount})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'unavailable' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('unavailable')}
        >
          Nonaktif ({colors.length - availableCount})
        </button>
      </div>

      {/* Collapsible Create / Edit Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId ? `Edit Warna: ${name}` : 'Tambah Warna Kertas Baru'}
              </h2>
              <p className={styles.tableCardSub}>
                Tentukan nama kertas wrap, kode warna hex, dan ketersediaan stok.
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
              <label className={styles.label}>Nama Warna Kertas</label>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Kode Warna Hex</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="color"
                  value={hexCode}
                  onChange={(e) => setHexCode(e.target.value)}
                  style={{
                    width: 44,
                    height: 40,
                    padding: 2,
                    border: '1px solid #e6ded3',
                    borderRadius: 10,
                    background: '#fff',
                    cursor: 'pointer',
                  }}
                />
                <input
                  className={styles.input}
                  value={hexCode}
                  onChange={(e) => setHexCode(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Tekstur / Foto Kertas (Opsional)</label>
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
                  <span className={styles.itemSecondary}>Foto kertas saat ini</span>
                </div>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Ketersediaan</label>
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
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <span>Tersedia untuk dipilih di katalog &amp; produk</span>
              </label>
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
                : 'Simpan Warna'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Palet Warna Kertas</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredColors.length} dari {colors.length} warna kertas
              {statusMessage ? ` • ${statusMessage}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && colors.length === 0}
              onSynced={loadColors}
              onMessage={setStatusMessage}
            />
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadColors}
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
              Tambah Warna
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
                placeholder="Cari nama warna atau kode hex..."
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
          <p className={styles.statusMessage}>Memuat daftar warna...</p>
        ) : filteredColors.length === 0 ? (
          <p className={styles.statusMessage}>Belum ada warna kertas yang cocok.</p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Swatch</th>
                  <th>Nama Warna</th>
                  <th>Kode Hex</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredColors.map((color) => (
                  <tr key={color.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: '50%',
                            backgroundColor: color.hexCode,
                            border: '2px solid #eae3d8',
                            display: 'inline-block',
                          }}
                        />
                        {color.imageUrl && (
                          <img
                            src={color.imageUrl}
                            alt={color.name}
                            className={styles.itemThumb}
                          />
                        )}
                      </div>
                    </td>
                    <td>
                      <p className={styles.itemPrimary}>{color.name}</p>
                    </td>
                    <td>
                      <span className={styles.itemSecondary}>{color.hexCode}</span>
                    </td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          color.isAvailable ? styles.badgeGreen : styles.badgeGray
                        }`}
                      >
                        {color.isAvailable ? 'Tersedia' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit warna"
                        onClick={() => handleEdit(color)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus warna"
                        onClick={() => handleDelete(color)}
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
