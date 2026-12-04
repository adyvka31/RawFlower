'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CategoryController } from '@/controllers/Category.controller';
import type { Category } from '@/models';
import styles from './AdminViews.module.css';

export function AdminCategoriesView() {
  const [items, setItems] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPopular, setIsPopular] = useState(false);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const res = await CategoryController.listCategories();
    if (res.success && res.data) setItems(res.data);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const reset = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setIsPopular(false);
    setImageFile(undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = editingId
      ? await CategoryController.updateCategory(
          editingId,
          { name, description, isPopular },
          imageFile
        )
      : await CategoryController.createCategory(
          { name, description, isPopular },
          imageFile
        );

    if (!res.success) {
      setStatus(res.error ?? 'Gagal menyimpan kategori.');
      return;
    }
    setStatus(editingId ? 'Kategori diperbarui.' : 'Kategori dibuat.');
    reset();
    await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Manage Categories</h1>
          <p className={styles.pageSubtitle}>View, Create, Edit, Delete Category</p>
        </div>
      </div>

      <form className={styles.panelCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Category Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Category Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0])}
            />
          </label>
          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>Description</span>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.input}
            />
          </label>
          <label style={{ display: 'flex', gap: 8, fontSize: '0.8rem' }}>
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
            />
            <span>Popular Category</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId ? 'Update Category' : 'Create Category'}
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
              <th>Name</th>
              <th>Slug</th>
              <th>Popular</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((cat) => (
              <tr key={cat.id}>
                <td>{cat.name}</td>
                <td>{cat.slug}</td>
                <td>{cat.isPopular ? 'Yes' : 'No'}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setEditingId(cat.id);
                      setName(cat.name);
                      setDescription(cat.description ?? '');
                      setIsPopular(Boolean(cat.isPopular));
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={async () => {
                      await CategoryController.deleteCategory(cat.id);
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
                <td colSpan={4}>Belum ada kategori.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
