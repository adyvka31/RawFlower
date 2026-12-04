'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Edit3,
  Flower2,
  Gift,
  Plus,
  RefreshCw,
  Ribbon,
  ScrollText,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CustomBouquetController } from '@/controllers/CustomBouquet.controller';
import { formatCurrency } from '@/lib/format';
import type { CustomItem, CustomItemType } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

const TYPE_INFO: Record<
  CustomItemType,
  {
    title: string;
    shortTitle: string;
    subtitle: string;
    defaultZIndex: string;
    icon: typeof ScrollText;
    iconColorClass: string;
  }
> = {
  paper: {
    title: 'Paper Wrap Options',
    shortTitle: 'Paper Wrap',
    subtitle: 'Lembaran kertas pembungkus dasar untuk custom bouquet studio.',
    defaultZIndex: '10',
    icon: ScrollText,
    iconColorClass: styles.iconOrange,
  },
  flower: {
    title: 'Flower Stems',
    shortTitle: 'Flower',
    subtitle: 'Tangkai bunga satuan yang dapat disusun bebas di atas kanvas.',
    defaultZIndex: '20',
    icon: Flower2,
    iconColorClass: styles.iconGreen,
  },
  bow: {
    title: 'Bows & Ribbons',
    shortTitle: 'Bows',
    subtitle: 'Pita satin dan ornamen pengikat untuk sentuhan akhir buket.',
    defaultZIndex: '30',
    icon: Ribbon,
    iconColorClass: styles.iconPurple,
  },
  additional: {
    title: 'Additional Add-ons',
    shortTitle: 'Additional',
    subtitle: 'Kartu ucapan, topper, serta add-on khusus custom maupun katalog.',
    defaultZIndex: '40',
    icon: Gift,
    iconColorClass: styles.iconBlue,
  },
};

export function AdminCustomProductsHub() {
  const [allItems, setAllItems] = useState<CustomItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCounts = async () => {
      setIsLoading(true);
      const res = await CustomBouquetController.listAllCustomItems();
      setAllItems(res.data ?? []);
      setIsLoading(false);
    };
    void loadCounts();
    window.addEventListener('rawflower:storefront-synced', loadCounts);
    return () => {
      window.removeEventListener('rawflower:storefront-synced', loadCounts);
    };
  }, []);

  const countsByType = useMemo(() => {
    const map: Record<CustomItemType, { total: number; available: number }> = {
      paper: { total: 0, available: 0 },
      flower: { total: 0, available: 0 },
      bow: { total: 0, available: 0 },
      additional: { total: 0, available: 0 },
    };
    allItems.forEach((item) => {
      map[item.type].total += 1;
      if (item.isAvailable) map[item.type].available += 1;
    });
    return map;
  }, [allItems]);

  return (
    <div className={styles.pageStack}>
      {/* Navigation Tabs */}
      <div className={styles.tabsContainer}>
        <Link
          href="/admin/custom-products"
          className={`${styles.tabBtn} ${styles.tabBtnActive}`}
        >
          Semua Folder ({allItems.length})
        </Link>
        {(Object.keys(TYPE_INFO) as CustomItemType[]).map((itemType) => (
          <Link
            key={itemType}
            href={`/admin/custom-products/${itemType}`}
            className={styles.tabBtn}
          >
            {TYPE_INFO[itemType].shortTitle} ({countsByType[itemType].total})
          </Link>
        ))}
      </div>

      {/* KPI Cards */}
      <section className={styles.statsGrid4}>
        {(Object.keys(TYPE_INFO) as CustomItemType[]).map((itemType) => {
          const meta = TYPE_INFO[itemType];
          const IconComponent = meta.icon;
          const counts = countsByType[itemType];
          return (
            <article key={itemType} className={styles.statCard}>
              <div className={`${styles.statIconCircle} ${meta.iconColorClass}`}>
                <IconComponent size={21} />
              </div>
              <div className={styles.statInfo}>
                <span className={styles.statTitle}>{meta.shortTitle}</span>
                <strong className={styles.statValue}>
                  {isLoading ? '...' : counts.total}
                </strong>
                <Link
                  href={`/admin/custom-products/${itemType}`}
                  className={styles.statFooterLink}
                >
                  <span className={styles.statTrendMuted}>
                    {counts.available} tersedia
                  </span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* Folder Cards */}
      <section className={styles.folderGrid}>
        {(Object.keys(TYPE_INFO) as CustomItemType[]).map((itemType) => {
          const meta = TYPE_INFO[itemType];
          const IconComponent = meta.icon;
          const counts = countsByType[itemType];
          return (
            <Link
              key={itemType}
              href={`/admin/custom-products/${itemType}`}
              className={styles.folderCard}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span className={`${styles.glanceIcon} ${meta.iconColorClass}`}>
                  <IconComponent size={18} />
                </span>
                <span className={`${styles.tableBadge} ${styles.badgeBrown}`}>
                  {counts.total} item
                </span>
              </div>
              <h2 className={styles.cardHeaderTitle}>{meta.title}</h2>
              <p className={styles.tableCardSub}>{meta.subtitle}</p>
              <span className={styles.statFooterLink}>
                <span>Kelola {meta.shortTitle}</span>
                <ArrowUpRight size={15} />
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}

interface AdminCustomItemsViewProps {
  type: CustomItemType;
}

export function AdminCustomItemsView({ type }: AdminCustomItemsViewProps) {
  const info = TYPE_INFO[type];
  const [items, setItems] = useState<CustomItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('25000');
  const [zIndex, setZIndex] = useState(info.defaultZIndex);
  const [isAvailable, setIsAvailable] = useState(true);
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadItems = async () => {
    setIsLoading(true);
    const res = await CustomBouquetController.listItemsByType(type);
    setItems(res.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [items, searchTerm]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('25000');
    setZIndex(info.defaultZIndex);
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

  const handleEdit = (item: CustomItem) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(String(item.price));
    setZIndex(String(item.zIndex ?? Number(info.defaultZIndex)));
    setIsAvailable(item.isAvailable);
    setExistingImageUrl(item.imageUrl);
    setImageFile(null);
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingId && !imageFile) {
      setStatusMessage('Pilih gambar PNG transparan untuk elemen custom.');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('');

    const payload = {
      type,
      name,
      price: Number(price) || 0,
      zIndex: Number(zIndex) || Number(info.defaultZIndex),
      isAvailable,
      imageUrl: existingImageUrl,
    };

    const result = editingId
      ? await CustomBouquetController.updateCustomItem(
          editingId,
          payload,
          imageFile ?? undefined
        )
      : await CustomBouquetController.createCustomItem(
          payload,
          imageFile ?? undefined
        );

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Item "${name}" berhasil diperbarui.`
          : `Item "${name}" berhasil ditambahkan.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadItems();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan item custom.');
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (item: CustomItem) => {
    if (!window.confirm(`Hapus item "${item.name}"?`)) return;
    const result = await CustomBouquetController.deleteCustomItem(item.id);
    if (result.success) {
      setStatusMessage(`Item "${item.name}" telah dihapus.`);
      await loadItems();
    } else {
      setStatusMessage(result.error || 'Gagal menghapus item.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* Sub-navigation Pill Tabs across Custom Bouquet Folders */}
      <div className={styles.tabsContainer}>
        <Link href="/admin/custom-products" className={styles.tabBtn}>
          Semua Folder
        </Link>
        {(Object.keys(TYPE_INFO) as CustomItemType[]).map((itemType) => (
          <Link
            key={itemType}
            href={`/admin/custom-products/${itemType}`}
            className={`${styles.tabBtn} ${
              itemType === type ? styles.tabBtnActive : ''
            }`}
          >
            {TYPE_INFO[itemType].shortTitle}
          </Link>
        ))}
      </div>

      {/* Collapsible Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId
                  ? `Edit ${info.shortTitle}: ${name}`
                  : `Tambah Item ${info.shortTitle}`}
              </h2>
              <p className={styles.tableCardSub}>{info.subtitle}</p>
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
              <label className={styles.label}>Nama Item</label>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Harga Satuan (IDR)</label>
              <input
                type="number"
                className={styles.input}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                min={0}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Default Layer (z-Index)</label>
              <input
                type="number"
                className={styles.input}
                value={zIndex}
                onChange={(e) => setZIndex(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Upload Gambar PNG</label>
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
                  <span className={styles.itemSecondary}>Aset tersimpan saat ini</span>
                </div>
              )}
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
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <span>Tersedia di Custom Bouquet Studio</span>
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
                : 'Simpan Item'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>{info.title}</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredItems.length} item
              {statusMessage ? ` • ${statusMessage}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && items.length === 0}
              onSynced={loadItems}
              onMessage={setStatusMessage}
            />
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadItems}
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
              Tambah {info.shortTitle}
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
                placeholder={`Cari item ${info.shortTitle.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {searchTerm && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => setSearchTerm('')}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat item...</p>
        ) : filteredItems.length === 0 ? (
          <p className={styles.statusMessage}>
            Belum ada item di folder {info.shortTitle}.
          </p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Harga</th>
                  <th>Layer (z-Index)</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className={styles.tdItemCell}>
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className={styles.itemThumb}
                          />
                        ) : (
                          <div className={styles.listAvatarCircle}>RF</div>
                        )}
                        <p className={styles.itemPrimary}>{item.name}</p>
                      </div>
                    </td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>z-{item.zIndex ?? info.defaultZIndex}</td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          item.isAvailable ? styles.badgeGreen : styles.badgeGray
                        }`}
                      >
                        {item.isAvailable ? 'Tersedia' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit item"
                        onClick={() => handleEdit(item)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus item"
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
