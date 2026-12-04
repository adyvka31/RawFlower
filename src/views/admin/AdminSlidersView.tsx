'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { SliderController } from '@/controllers/Slider.controller';
import type { Slider } from '@/models';
import styles from './AdminViews.module.css';

export function AdminSlidersView() {
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [order, setOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const res = await SliderController.listSliders();
    if (res.success && res.data) setSliders(res.data);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setOrder('1');
    setIsActive(true);
    setImageFile(undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = editingId
      ? await SliderController.updateSlider(
          editingId,
          { title, subtitle, order: Number(order) || 1, isActive },
          imageFile
        )
      : await SliderController.createSlider(
          {
            title,
            subtitle,
            imageUrl: '/og-image.webp',
            order: Number(order) || 1,
            isActive,
          },
          imageFile
        );

    if (!res.success) {
      setStatus(res.error ?? 'Gagal menyimpan slider.');
      return;
    }
    setStatus(editingId ? 'Slider diperbarui.' : 'Slider dibuat.');
    reset();
    await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Manage Sliders</h1>
          <p className={styles.pageSubtitle}>View, Create, Edit, Delete Slider</p>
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
            <span className={styles.label}>Order</span>
            <input
              type="number"
              min={1}
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>Subtitle</span>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Banner Image (Cloudinary)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0])}
            />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem' }}>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Active</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId ? 'Update Slider' : 'Create Slider'}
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
              <th>Title</th>
              <th>Order</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sliders.map((s) => (
              <tr key={s.id}>
                <td>
                  <img src={s.imageUrl || '/og-image.webp'} alt={s.title} className={styles.thumb} />
                </td>
                <td>{s.title}</td>
                <td>{s.order}</td>
                <td>{s.isActive ? 'Yes' : 'No'}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setEditingId(s.id);
                      setTitle(s.title);
                      setSubtitle(s.subtitle ?? '');
                      setOrder(String(s.order));
                      setIsActive(s.isActive);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={async () => {
                      await SliderController.deleteSlider(s.id);
                      await refresh();
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {sliders.length === 0 && (
              <tr>
                <td colSpan={5}>Belum ada slider.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
