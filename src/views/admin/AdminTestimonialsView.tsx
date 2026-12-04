'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Edit3,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { TestimonialController } from '@/controllers/Testimonial.controller';
import { LANDING_TESTIMONIALS } from '@/data/testimonials';
import type { Testimonial } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

type TestimonialTab = 'all' | 'active' | 'hidden';

const VARIANT_LABELS: Record<0 | 1 | 2, string> = {
  0: 'Warm Kraft Card',
  1: 'Classic Ivory Paper',
  2: 'Botanical Script Paper',
};

export function AdminTestimonialsView() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeTab, setActiveTab] = useState<TestimonialTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('Customer');
  const [quote, setQuote] = useState('');
  const [variant, setVariant] = useState<0 | 1 | 2>(0);
  const [tiltDeg, setTiltDeg] = useState('-1.4');
  const [order, setOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async (autoSeedIfEmpty = false) => {
    setIsLoading(true);
    const res = await TestimonialController.listTestimonials(false);
    if (!res.success) {
      setTestimonials([]);
      setStatusMessage(
        res.error?.includes('permissions')
          ? 'Akses koleksi testimonials ditolak Firestore Rules. Publish file firestore.rules terbaru di Firebase Console.'
          : res.error || 'Gagal memuat testimoni.'
      );
      setIsLoading(false);
      return;
    }

    const list = res.data ?? [];
    if (
      autoSeedIfEmpty &&
      list.length === 0 &&
      typeof window !== 'undefined' &&
      !window.sessionStorage.getItem('rawflower_testi_autoseed')
    ) {
      window.sessionStorage.setItem('rawflower_testi_autoseed', '1');
      let hadError = false;
      for (let i = 0; i < LANDING_TESTIMONIALS.length; i += 1) {
        const sample = LANDING_TESTIMONIALS[i];
        const createRes = await TestimonialController.createTestimonial({
          quote: sample.quote,
          author: sample.author,
          role: sample.role,
          variant: sample.variant,
          tiltDeg: sample.tiltDeg,
          order: i + 1,
          isActive: true,
        });
        if (!createRes.success) {
          hadError = true;
          setStatusMessage(
            createRes.error?.includes('permissions')
              ? 'Akses tulis testimonials ditolak Firestore Rules. Publish firestore.rules terbaru di Firebase Console agar 6 testimoni Home tersinkron.'
              : createRes.error || 'Gagal menyinkronkan testimoni.'
          );
          break;
        }
      }
      if (!hadError) {
        const retry = await TestimonialController.listTestimonials(false);
        setTestimonials(retry.data ?? []);
        setStatusMessage('6 testimoni default berhasil disinkronkan.');
        setIsLoading(false);
        return;
      }
    }

    setTestimonials(list);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadData(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCount = useMemo(
    () => testimonials.filter((item) => item.isActive).length,
    [testimonials]
  );

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return testimonials.filter((item) => {
      if (activeTab === 'active' && !item.isActive) return false;
      if (activeTab === 'hidden' && item.isActive) return false;
      if (!q) return true;
      return `${item.author} ${item.role} ${item.quote}`
        .toLowerCase()
        .includes(q);
    });
  }, [testimonials, activeTab, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setAuthor('');
    setRole('Verified Customer');
    setQuote('');
    setVariant(0);
    setTiltDeg('1.2');
    setOrder(String(testimonials.length + 1));
    setIsActive(true);
  };

  const openCreateForm = () => {
    resetForm();
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (item: Testimonial) => {
    setEditingId(item.id);
    setAuthor(item.author);
    setRole(item.role);
    setQuote(item.quote);
    setVariant(item.variant);
    setTiltDeg(String(item.tiltDeg));
    setOrder(String(item.order));
    setIsActive(item.isActive);
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSeedDefaults = async () => {
    setIsSubmitting(true);
    setStatusMessage('');
    for (let i = 0; i < LANDING_TESTIMONIALS.length; i += 1) {
      const sample = LANDING_TESTIMONIALS[i];
      await TestimonialController.createTestimonial({
        quote: sample.quote,
        author: sample.author,
        role: sample.role,
        variant: sample.variant,
        tiltDeg: sample.tiltDeg,
        order: i + 1,
        isActive: true,
      });
    }
    setStatusMessage('Berhasil mengimpor testimoni default ke database.');
    await loadData();
    setIsSubmitting(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('');

    const payload = {
      author,
      role,
      quote,
      variant,
      tiltDeg: Number(tiltDeg) || 0,
      order: Number(order) || 1,
      isActive,
    };

    const result = editingId
      ? await TestimonialController.updateTestimonial(editingId, payload)
      : await TestimonialController.createTestimonial(payload);

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Testimoni dari ${author} berhasil diperbarui.`
          : `Testimoni baru dari ${author} berhasil ditambahkan.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadData();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan testimoni.');
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (item: Testimonial) => {
    if (!window.confirm(`Hapus testimoni dari "${item.author}"?`)) return;
    const res = await TestimonialController.deleteTestimonial(item.id);
    if (res.success) {
      setStatusMessage(`Testimoni dari ${item.author} dihapus.`);
      await loadData();
    } else {
      setStatusMessage(res.error || 'Gagal menghapus testimoni.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* KPI Overview */}
      <section className={styles.statsGrid4}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <MessageSquareQuote size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Testimoni</span>
            <strong className={styles.statValue}>{testimonials.length}</strong>
            <span className={styles.statTrendMuted}>
              Section Happy Customer landing
            </span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconGreen}`}>
            <CheckCircle2 size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Ditampilkan Aktif</span>
            <strong className={styles.statValue}>{activeCount}</strong>
            <span className={styles.statTrendUp}>Live di halaman utama</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconOrange}`}>
            <Sparkles size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Tersembunyi / Draft</span>
            <strong className={styles.statValue}>
              {testimonials.length - activeCount}
            </strong>
            <span className={styles.statTrendMuted}>Tidak tampil publik</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <RefreshCw size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Mode Sumber Data</span>
            <strong className={styles.statValue}>
              {testimonials.length > 0 ? 'Firestore' : 'Default'}
            </strong>
            <span className={styles.statTrendMuted}>
              {testimonials.length > 0
                ? 'Menggunakan data admin'
                : 'Klik Import Default jika kosong'}
            </span>
          </div>
        </article>
      </section>

      {/* Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('all')}
        >
          Semua Testimoni ({testimonials.length})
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
            activeTab === 'hidden' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('hidden')}
        >
          Disembunyikan ({testimonials.length - activeCount})
        </button>
      </div>

      {/* Collapsible Create / Edit Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId
                  ? `Edit Testimoni: ${author}`
                  : 'Tambah Testimoni Pelanggan'}
              </h2>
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
              <label className={styles.label}>Nama Pelanggan</label>
              <input
                className={styles.input}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Profesi / Label Pembeli</label>
              <input
                className={styles.input}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Verified Customer"
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Gaya Kertas Note Card</label>
              <select
                className={styles.input}
                value={variant}
                onChange={(e) => setVariant(Number(e.target.value) as 0 | 1 | 2)}
              >
                <option value={0}>Warm Kraft Card</option>
                <option value={1}>Classic Ivory Paper</option>
                <option value={2}>Botanical Script Paper</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Kemiringan Kartu (deg) &amp; Urutan</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  type="number"
                  step="0.2"
                  min="-4"
                  max="4"
                  className={styles.input}
                  value={tiltDeg}
                  onChange={(e) => setTiltDeg(e.target.value)}
                  title="Derajat kemiringan"
                />
                <input
                  type="number"
                  min="1"
                  className={styles.input}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  title="Urutan tampil"
                />
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Ulasan / Quote</label>
              <textarea
                className={styles.textarea}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="“Buketnya sangat segar dan elegan...”"
                required
              />
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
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
                <span>Tampilkan testimoni ini di halaman Landing</span>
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
                : 'Simpan Testimoni'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Testimoni Pelanggan</h2>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && testimonials.length === 0}
              onSynced={() => loadData(false)}
              onMessage={setStatusMessage}
            />
            {testimonials.length === 0 && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={handleSeedDefaults}
                disabled={isSubmitting}
              >
                Import Default (6)
              </button>
            )}
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() => void loadData(false)}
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
              Tambah Testimoni
            </button>
          </div>
        </div>
        {statusMessage && (
          <div style={{ padding: '0 24px' }}>
            <p className={styles.statusMessage}>{statusMessage}</p>
          </div>
        )}

        <div className={styles.tableFiltersBar}>
          <div className={styles.filterGroupLeft}>
            <div className={styles.searchInputWrap}>
              <Search size={16} color="#9e9087" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari nama pelanggan atau isi testimoni..."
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
          <p className={styles.statusMessage}>Memuat testimoni...</p>
        ) : filteredList.length === 0 ? (
          <p className={styles.statusMessage}>
            Belum ada testimoni di database. Saat kosong, halaman depan menampilkan 6 testimoni default; Anda bisa klik &ldquo;Import Default (6)&rdquo; atau &ldquo;Tambah Testimoni&rdquo;.
          </p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Pelanggan</th>
                  <th>Ulasan</th>
                  <th>Gaya Kertas</th>
                  <th>Urutan</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <p className={styles.itemPrimary}>{item.author}</p>
                      <p className={styles.itemSecondary}>{item.role}</p>
                    </td>
                    <td className={styles.tdTruncate} title={item.quote}>
                      <span className={styles.itemSecondary} style={{ color: '#333' }}>
                        {item.quote}
                      </span>
                    </td>
                    <td>{VARIANT_LABELS[item.variant]}</td>
                    <td>#{item.order}</td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          item.isActive ? styles.badgeGreen : styles.badgeGray
                        }`}
                      >
                        {item.isActive ? 'Aktif' : 'Disembunyikan'}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit testimoni"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus testimoni"
                        onClick={() => handleDelete(item)}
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
