'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ColorController } from '@/controllers/Color.controller';
import type { PaperColor } from '@/models';
import styles from './AdminViews.module.css';

export function AdminColorsView() {
  const [colors, setColors] = useState<PaperColor[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [hexCode, setHexCode] = useState('#B58D63');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const res = await ColorController.listColors();
    if (res.success && res.data) setColors(res.data);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const reset = () => {
    setEditingId(null);
    setName('');
    setHexCode('#B58D63');
    setIsAvailable(true);
    setImageFile(undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = editingId
      ? await ColorController.updateColor(
          editingId,
          { name, hexCode, isAvailable },
          imageFile
        )
      : await ColorController.createColor(
          { name, hexCode, isAvailable },
          imageFile
        );

    if (!res.success) {
      setStatus(res.error ?? 'Gagal menyimpan warna.');
      return;
    }
    setStatus(editingId ? 'Warna diperbarui.' : 'Warna ditambahkan.');
    reset();
    await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Manage Paper Colors</h1>
          <p className={styles.pageSubtitle}>View, Create, Edit, Delete Color</p>
        </div>
      </div>

      <form className={styles.panelCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Color Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Hex Color</span>
            <input
              type="color"
              value={hexCode}
              onChange={(e) => setHexCode(e.target.value)}
              style={{ width: 72, height: 38, border: 'none' }}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Paper Texture Image (Optional)</span>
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
            {editingId ? 'Update Color' : 'Create Color'}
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
              <th>Swatch</th>
              <th>Name</th>
              <th>Hex</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {colors.map((c) => (
              <tr key={c.id}>
                <td>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 24,
                      height: 24,
                      borderRadius: 4,
                      backgroundColor: c.hexCode,
                      border: '1px solid #bfa88b',
                    }}
                  />
                </td>
                <td>{c.name}</td>
                <td>{c.hexCode}</td>
                <td>{c.isAvailable ? 'Yes' : 'No'}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setEditingId(c.id);
                      setName(c.name);
                      setHexCode(c.hexCode);
                      setIsAvailable(c.isAvailable);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={async () => {
                      await ColorController.deleteColor(c.id);
                      await refresh();
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {colors.length === 0 && (
              <tr>
                <td colSpan={5}>Belum ada warna kertas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
