'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Boxes,
  Edit3,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CategoryController } from '@/controllers/Category.controller';
import { ColorController } from '@/controllers/Color.controller';
import { CustomBouquetController } from '@/controllers/CustomBouquet.controller';
import { ProductController } from '@/controllers/Product.controller';
import { formatCurrency, slugify } from '@/lib/format';
import type { Category, CustomItem, PaperColor, Product } from '@/models';
import { SeedStorefrontButton } from './SeedStorefrontButton';
import styles from './AdminViews.module.css';

type ProductTab = 'all' | 'featured' | 'low_stock';

export function AdminProductsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [colors, setColors] = useState<PaperColor[]>([]);
  const [additionals, setAdditionals] = useState<CustomItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  // Filters & tabs
  const [activeTab, setActiveTab] = useState<ProductTab>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Form Drawer State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [price, setPrice] = useState('150000');
  const [stock, setStock] = useState('20');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [selectedColorIds, setSelectedColorIds] = useState<string[]>([]);
  const [selectedAdditionalIds, setSelectedAdditionalIds] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    const [prodRes, catRes, colRes, addRes] = await Promise.all([
      ProductController.listProducts(),
      CategoryController.listCategories(),
      ColorController.listColors(),
      CustomBouquetController.listItemsByType('additional'),
    ]);

    setProducts(prodRes.data ?? []);
    setCategories(catRes.data ?? []);
    setColors(colRes.data ?? []);
    setAdditionals(addRes.data ?? []);
    if (!categoryId && (catRes.data?.length ?? 0) > 0) {
      setCategoryId(catRes.data![0].id);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categories]);

  const metrics = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const featuredCount = products.filter((p) => p.isFeatured).length;
    const lowStockCount = products.filter((p) => p.stock <= 10).length;
    return { totalStock, featuredCount, lowStockCount };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      if (activeTab === 'featured' && !product.isFeatured) return false;
      if (activeTab === 'low_stock' && product.stock > 10) return false;
      if (categoryFilter !== 'all' && product.categoryId !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const catName = categoryMap.get(product.categoryId) ?? '';
      return [product.name, product.slug, product.description, catName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [products, activeTab, categoryFilter, searchTerm, categoryMap]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setPrice('150000');
    setStock('20');
    setCategoryId(categories[0]?.id ?? '');
    setDescription('');
    setIsFeatured(false);
    setSelectedColorIds([]);
    setSelectedAdditionalIds([]);
    setExistingImages([]);
    setManualImageUrl('');
    setImageFiles([]);
  };

  const openCreateForm = () => {
    resetForm();
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setSlug(product.slug);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setCategoryId(product.categoryId);
    setDescription(product.description);
    setIsFeatured(Boolean(product.isFeatured));
    setSelectedColorIds(product.availableColorIds);
    setSelectedAdditionalIds(product.additionalOptionIds);
    setExistingImages(product.images);
    setImageFiles([]);
    setStatusMessage('');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleSelection = (
    value: string,
    selected: string[],
    setter: (next: string[]) => void
  ) => {
    if (selected.includes(value)) {
      setter(selected.filter((item) => item !== value));
    } else {
      setter([...selected, value]);
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setExistingImages((prev) => [...prev, trimmed]);
    setManualImageUrl('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('');

    const payload = {
      name,
      slug: slug || slugify(name),
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      categoryId,
      description,
      isFeatured,
      availableColorIds: selectedColorIds,
      additionalOptionIds: selectedAdditionalIds,
      images: existingImages,
    };

    const result = editingId
      ? await ProductController.updateProduct(editingId, payload, imageFiles)
      : await ProductController.createProduct(payload, imageFiles);

    if (result.success) {
      setStatusMessage(
        editingId
          ? `Produk "${name}" berhasil diperbarui.`
          : `Produk "${name}" berhasil ditambahkan ke katalog.`
      );
      resetForm();
      setIsFormOpen(false);
      await loadData();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan data produk.');
    }

    setIsSubmitting(false);
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return;
    const result = await ProductController.deleteProduct(product.id);
    if (result.success) {
      setStatusMessage(`Produk "${product.name}" telah dihapus.`);
      await loadData();
    } else {
      setStatusMessage(result.error || 'Gagal menghapus produk.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* KPI Overview */}
      <section className={styles.statsGrid4}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <Layers size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Produk</span>
            <strong className={styles.statValue}>{products.length}</strong>
            <span className={styles.statTrendMuted}>
              {categories.length} kategori aktif
            </span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconOrange}`}>
            <Boxes size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Stok Unit</span>
            <strong className={styles.statValue}>{metrics.totalStock}</strong>
            <span className={styles.statTrendMuted}>Stok siap dirangkai</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <Sparkles size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Produk Pilihan</span>
            <strong className={styles.statValue}>{metrics.featuredCount}</strong>
            <span className={styles.statTrendUp}>Tampil di homepage</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div
            className={`${styles.statIconCircle} ${
              metrics.lowStockCount > 0 ? styles.iconRed : styles.iconGreen
            }`}
          >
            <AlertTriangle size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Stok Menipis (&le; 10)</span>
            <strong className={styles.statValue}>{metrics.lowStockCount}</strong>
            <span className={styles.statTrendMuted}>Perlu restock segera</span>
          </div>
        </article>
      </section>

      {/* Khayae-style Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('all')}
        >
          Semua Produk ({products.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'featured' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('featured')}
        >
          Popular Selection ({metrics.featuredCount})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            activeTab === 'low_stock' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setActiveTab('low_stock')}
        >
          Stok Menipis ({metrics.lowStockCount})
        </button>
      </div>

      {/* Collapsible Create / Edit Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId ? `Edit Produk: ${name}` : 'Tambah Produk Buket Baru'}
              </h2>
              <p className={styles.tableCardSub}>
                Lengkapi informasi harga, kategori, stok, galeri gambar, dan opsi warna kertas.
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
              <label className={styles.label}>Nama Produk</label>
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
              <label className={styles.label}>Harga (IDR)</label>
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
              <label className={styles.label}>Stok Tersedia</label>
              <input
                type="number"
                className={styles.input}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                min={0}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Kategori</label>
              <select
                className={styles.input}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                <option value="">Pilih Kategori...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Status Tampilan</label>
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
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span>Tampilkan di Popular Selection Homepage</span>
              </label>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Deskripsi Produk</label>
              <textarea
                className={styles.textarea}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Upload Gambar Baru (Multi-file)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                className={styles.input}
                onChange={(e) => setImageFiles(Array.from(e.target.files ?? []))}
              />
              {imageFiles.length > 0 && (
                <span className={styles.itemSecondary}>
                  {imageFiles.length} file siap diupload saat disimpan
                </span>
              )}
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Tambah URL Gambar Manual</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className={styles.input}
                  value={manualImageUrl}
                  onChange={(e) => setManualImageUrl(e.target.value)}
                  placeholder="https://..."
                />
                <button
                  type="button"
                  className={styles.btnOutline}
                  onClick={handleAddManualUrl}
                >
                  Tambah
                </button>
              </div>
            </div>

            {existingImages.length > 0 && (
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>
                  Gambar Produk Saat Ini ({existingImages.length})
                </label>
                <div className={styles.imageGalleryStrip}>
                  {existingImages.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className={styles.imagePreviewItem}
                    >
                      <img src={imgUrl} alt={`Preview ${idx + 1}`} />
                      <button
                        type="button"
                        className={styles.imageRemoveBadge}
                        onClick={() =>
                          setExistingImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        title="Hapus gambar"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Opsi Warna Kertas Tersedia</label>
              <div className={styles.chipSelectGrid}>
                {colors.map((color) => (
                  <label key={color.id} className={styles.chipToggle}>
                    <input
                      type="checkbox"
                      checked={selectedColorIds.includes(color.id)}
                      onChange={() =>
                        toggleSelection(
                          color.id,
                          selectedColorIds,
                          setSelectedColorIds
                        )
                      }
                    />
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: color.hexCode,
                        border: '1px solid #d9d0c4',
                      }}
                    />
                    <span>{color.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Opsi Additional / Add-on</label>
              <div className={styles.chipSelectGrid}>
                {additionals.map((item) => (
                  <label key={item.id} className={styles.chipToggle}>
                    <input
                      type="checkbox"
                      checked={selectedAdditionalIds.includes(item.id)}
                      onChange={() =>
                        toggleSelection(
                          item.id,
                          selectedAdditionalIds,
                          setSelectedAdditionalIds
                        )
                      }
                    />
                    <span>
                      {item.name} (+{formatCurrency(item.price)})
                    </span>
                  </label>
                ))}
              </div>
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
                : 'Simpan Produk'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Produk Buket</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredProducts.length} dari {products.length} produk
              {statusMessage ? ` • ${statusMessage}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <SeedStorefrontButton
              visible={!isLoading && products.length === 0}
              onSynced={loadData}
              onMessage={setStatusMessage}
            />
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadData}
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
              Tambah Produk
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
                placeholder="Cari nama produk, slug, atau kategori..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className={styles.selectInput}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {(searchTerm || categoryFilter !== 'all' || activeTab !== 'all') && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setActiveTab('all');
                }}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat data produk...</p>
        ) : filteredProducts.length === 0 ? (
          <p className={styles.statusMessage}>
            Tidak ada produk yang cocok dengan filter saat ini.
          </p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Stok</th>
                  <th>Highlight</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const stockBadge =
                    product.stock === 0
                      ? styles.badgeRed
                      : product.stock <= 10
                      ? styles.badgeOrange
                      : styles.badgeGreen;
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className={styles.tdItemCell}>
                          {product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className={styles.itemThumb}
                            />
                          ) : (
                            <div className={styles.listAvatarCircle}>RF</div>
                          )}
                          <div>
                            <p className={styles.itemPrimary}>{product.name}</p>
                            <p className={styles.itemSecondary}>/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td>{categoryMap.get(product.categoryId) || '-'}</td>
                      <td>
                        <span className={styles.itemPrimary}>
                          {formatCurrency(product.price)}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.tableBadge} ${stockBadge}`}>
                          {product.stock} unit
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.tableBadge} ${
                            product.isFeatured ? styles.badgeBrown : styles.badgeGray
                          }`}
                        >
                          {product.isFeatured ? 'Popular' : 'Reguler'}
                        </span>
                      </td>
                      <td className={styles.tdActions}>
                        <button
                          type="button"
                          className={styles.actionIconBtn}
                          title="Edit produk"
                          onClick={() => handleEdit(product)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                          title="Hapus produk"
                          onClick={() => handleDelete(product)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
