'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { FolderOpen } from 'lucide-react';
import { CustomBouquetController } from '@/controllers/CustomBouquet.controller';
import { formatCurrency } from '@/lib/format';
import type { CustomItem, CustomItemType } from '@/models';
import styles from './AdminViews.module.css';

const FOLDERS: Array<{ type: CustomItemType; title: string; desc: string }> = [
  {
    type: 'paper',
    title: 'Folder Paper Item',
    desc: 'Kelola kertas wrapping untuk Custom Bouquet Studio.',
  },
  {
    type: 'flower',
    title: 'Folder Flower Item',
    desc: 'Kelola tangkai bunga satuan untuk drag & drop.',
  },
  {
    type: 'bow',
    title: 'Folder Bows Item',
    desc: 'Kelola pita & ribbon dekoratif buket.',
  },
  {
    type: 'additional',
    title: 'Folder Additional Item',
    desc: 'Kelola kartu ucapan, card holder, dan tambahan lainnya.',
  },
];

export function AdminCustomProductsHub() {
  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Custom Product Folders</h1>
          <p className={styles.pageSubtitle}>
            Pilih folder item sesuai struktur Custom Bouquet Studio
          </p>
        </div>
      </div>

      <div className={styles.folderGrid}>
        {FOLDERS.map((folder) => (
          <Link
            key={folder.type}
            href={`/admin/custom-products/${folder.type}`}
            className={styles.folderCard}
          >
            <FolderOpen size={24} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
              {folder.title}
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#755b4d' }}>{folder.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

const TYPE_TITLES: Record<CustomItemType, string> = {
  paper: 'Paper Item',
  flower: 'Flower Item',
  bow: 'Bows Item',
  additional: 'Additional Item',
};

export function AdminCustomItemsView({ type }: { type: CustomItemType }) {
  const [items, setItems] = useState<CustomItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('20000');
  const [zIndex, setZIndex] = useState('3');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [status, setStatus] = useState('');

  const label = TYPE_TITLES[type] ?? 'Custom Item';

  const refresh = async () => {
    const res = await CustomBouquetController.listItemsByType(type);
    if (res.success && res.data) setItems(res.data);
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const reset = () => {
    setEditingId(null);
    setName('');
    setPrice('20000');
    setZIndex('3');
    setIsAvailable(true);
    setImageFile(undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = editingId
      ? await CustomBouquetController.updateCustomItem(
          editingId,
          {
            name,
            price: Number(price) || 0,
            zIndex: Number(zIndex) || 3,
            isAvailable,
          },
          imageFile
        )
      : await CustomBouquetController.createCustomItem(
          {
            type,
            name,
            price: Number(price) || 0,
            zIndex: Number(zIndex) || 3,
            isAvailable,
            imageUrl: '/logo.webp',
          },
          imageFile
        );

    if (!res.success) {
      setStatus(res.error ?? `Gagal menyimpan ${label}.`);
      return;
    }
    setStatus(editingId ? `${label} diperbarui.` : `${label} dibuat.`);
    reset();
    await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Manage {label}</h1>
          <p className={styles.pageSubtitle}>
            View, Create, Edit, and Delete {label}
          </p>
        </div>
        <Link href="/admin/custom-products" className={styles.secondaryBtn}>
          All Folders
        </Link>
      </div>

      <form className={styles.panelCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Item Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Price (IDR)</span>
            <input
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Layer Z-Index</span>
            <input
              type="number"
              min={1}
              max={20}
              value={zIndex}
              onChange={(e) => setZIndex(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Transparent PNG/WebP Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0])}
            />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem' }}>
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            <span>Available</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId ? `Update ${label}` : `Create ${label}`}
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
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <img
                    src={item.imageUrl || '/logo.webp'}
                    alt={item.name}
                    className={styles.thumb}
                  />
                </td>
                <td>{item.name}</td>
                <td>{formatCurrency(item.price)}</td>
                <td>{item.isAvailable ? 'Yes' : 'No'}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setEditingId(item.id);
                      setName(item.name);
                      setPrice(String(item.price));
                      setZIndex(String(item.zIndex ?? 3));
                      setIsAvailable(item.isAvailable);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={async () => {
                      await CustomBouquetController.deleteCustomItem(item.id);
                      await refresh();
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5}>Belum ada {label}.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
