'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CategoryController } from '@/controllers/Category.controller';
import { ProductController } from '@/controllers/Product.controller';
import { formatCurrency } from '@/lib/format';
import type { Category, Product } from '@/models';
import styles from './AdminViews.module.css';

export function AdminProductsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('200000');
  const [stock, setStock] = useState('10');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const [pRes, cRes] = await Promise.all([
      ProductController.listProducts(),
      CategoryController.listCategories(),
    ]);
    if (pRes.success && pRes.data) setProducts(pRes.data);
    if (cRes.success && cRes.data) {
      setCategories(cRes.data);
      const firstCategoryId = cRes.data[0]?.id;
      if (firstCategoryId) {
        setCategoryId((prev) => prev || firstCategoryId);
      }
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('200000');
    setStock('10');
    setDescription('');
    setIsFeatured(false);
    setImageFile(undefined);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('');

    const payload = {
      name,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      categoryId,
      description,
      isFeatured,
      images: [],
      availableColorIds: [],
      additionalOptionIds: [],
    };

    const res = editingId
      ? await ProductController.updateProduct(
          editingId,
          {
            name: payload.name,
            price: payload.price,
            stock: payload.stock,
            categoryId: payload.categoryId,
            description: payload.description,
            isFeatured: payload.isFeatured,
          },
          imageFile ? [imageFile] : undefined
        )
      : await ProductController.createProduct(
          payload,
          imageFile ? [imageFile] : undefined
        );

    if (!res.success) {
      setStatus(res.error ?? 'Gagal menyimpan produk.');
      return;
    }

    setStatus(editingId ? 'Produk diperbarui.' : 'Produk berhasil dibuat.');
    resetForm();
    await refresh();
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setPrice(String(p.price));
    setStock(String(p.stock));
    setCategoryId(p.categoryId);
    setDescription(p.description);
    setIsFeatured(Boolean(p.isFeatured));
  };

  const handleDelete = async (id: string) => {
    const res = await ProductController.deleteProduct(id);
    if (res.success) await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Manage Products</h1>
          <p className={styles.pageSubtitle}>View, Create, Edit, and Delete Products</p>
        </div>
      </div>

      <form className={styles.panelCard} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Product Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Category</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={styles.select}
            >
              <option value="">Pilih kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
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
            <span className={styles.label}>Stock</span>
            <input
              type="number"
              required
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={styles.input}
            />
          </label>

          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Product Image (Cloudinary)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0])}
            />
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.8rem',
            }}
          >
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>Tampilkan di Popular Selection</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId ? 'Update Product' : 'Create Product'}
          </button>
          {editingId && (
            <button type="button" className={styles.secondaryBtn} onClick={resetForm}>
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
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <img
                    src={p.images[0] || '/logo.webp'}
                    alt={p.name}
                    className={styles.thumb}
                  />
                </td>
                <td>{p.name}</td>
                <td>{formatCurrency(p.price)}</td>
                <td>{p.stock}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => handleEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() => void handleDelete(p.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5}>Belum ada produk di Firestore.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
