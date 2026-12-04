'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Boxes,
  Copy,
  DollarSign,
  Edit3,
  LayoutTemplate,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  StarOff,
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

export function AdminPopularProductsView() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [colors, setColors] = useState<PaperColor[]>([]);
  const [additionals, setAdditionals] = useState<CustomItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Panels: 'none' | 'template' | 'form'
  const [activePanel, setActivePanel] = useState<'none' | 'template' | 'form'>('none');
  const [templateSearch, setTemplateSearch] = useState('');

  // Form state (Create manual / Clone from template / Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [templateSourceName, setTemplateSourceName] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [price, setPrice] = useState('250000');
  const [stock, setStock] = useState('15');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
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

    const cats = catRes.data ?? [];
    setProducts(prodRes.data ?? []);
    setCategories(cats);
    setColors(colRes.data ?? []);
    setAdditionals(addRes.data ?? []);
    if (!categoryId && cats.length > 0) {
      setCategoryId(cats[0].id);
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

  const popularProducts = useMemo(
    () => products.filter((p) => p.isFeatured),
    [products]
  );

  const regularProducts = useMemo(
    () => products.filter((p) => !p.isFeatured),
    [products]
  );

  const filteredPopular = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return popularProducts;
    return popularProducts.filter((p) => {
      const catName = categoryMap.get(p.categoryId) ?? '';
      return `${p.name} ${p.slug} ${p.description} ${catName}`
        .toLowerCase()
        .includes(q);
    });
  }, [popularProducts, searchTerm, categoryMap]);

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const catName = categoryMap.get(p.categoryId) ?? '';
      return `${p.name} ${catName}`.toLowerCase().includes(q);
    });
  }, [products, templateSearch, categoryMap]);

  const metrics = useMemo(() => {
    const totalStock = popularProducts.reduce((sum, p) => sum + p.stock, 0);
    const avgPrice =
      popularProducts.length > 0
        ? Math.round(
            popularProducts.reduce((sum, p) => sum + p.price, 0) /
              popularProducts.length
          )
        : 0;
    return { totalStock, avgPrice };
  }, [popularProducts]);

  const resetForm = () => {
    setEditingId(null);
    setTemplateSourceName(null);
    setName('');
    setSlug('');
    setPrice('250000');
    setStock('15');
    setCategoryId(categories[0]?.id ?? '');
    setDescription('');
    setSelectedColorIds([]);
    setSelectedAdditionalIds([]);
    setExistingImages([]);
    setManualImageUrl('');
    setImageFiles([]);
  };

  const openManualCreate = () => {
    resetForm();
    setStatusMessage('');
    setActivePanel('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTemplatePicker = () => {
    setStatusMessage('');
    setActivePanel((prev) => (prev === 'template' ? 'none' : 'template'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditPopular = (product: Product) => {
    setEditingId(product.id);
    setTemplateSourceName(null);
    setName(product.name);
    setSlug(product.slug);
    setPrice(String(product.price));
    setStock(String(product.stock));
    setCategoryId(product.categoryId);
    setDescription(product.description);
    setSelectedColorIds(product.availableColorIds);
    setSelectedAdditionalIds(product.additionalOptionIds);
    setExistingImages(product.images);
    setImageFiles([]);
    setStatusMessage('');
    setActivePanel('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePromoteExistingProduct = async (template: Product) => {
    setIsSubmitting(true);
    setStatusMessage('');
    const res = await ProductController.updateProduct(template.id, {
      isFeatured: true,
    });
    if (res.success) {
      setStatusMessage(
        `"${template.name}" berhasil ditambahkan ke Popular Product.`
      );
      setActivePanel('none');
      await loadData();
    } else {
      setStatusMessage(res.error || 'Gagal mempromosikan produk.');
    }
    setIsSubmitting(false);
  };

  const handleCloneFromTemplate = (template: Product) => {
    setEditingId(null);
    setTemplateSourceName(template.name);
    const clonedName = `${template.name} (Popular)`;
    setName(clonedName);
    setSlug(slugify(`${template.slug}-popular-${Date.now().toString().slice(-4)}`));
    setPrice(String(template.price));
    setStock(String(template.stock));
    setCategoryId(template.categoryId);
    setDescription(template.description);
    setSelectedColorIds([...template.availableColorIds]);
    setSelectedAdditionalIds([...template.additionalOptionIds]);
    setExistingImages([...template.images]);
    setImageFiles([]);
    setActivePanel('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveFromPopular = async (product: Product) => {
    if (
      !window.confirm(
        `Keluarkan "${product.name}" dari Popular Product? (Produk tetap ada di Product / Collection)`
      )
    ) {
      return;
    }
    const res = await ProductController.updateProduct(product.id, {
      isFeatured: false,
    });
    if (res.success) {
      setStatusMessage(`"${product.name}" dikeluarkan dari Popular Product.`);
      await loadData();
    } else {
      setStatusMessage(res.error || 'Gagal memperbarui status popular.');
    }
  };

  const handleDeletePermanent = async (product: Product) => {
    if (
      !window.confirm(
        `Hapus permanen produk "${product.name}" dari seluruh toko?`
      )
    ) {
      return;
    }
    const res = await ProductController.deleteProduct(product.id);
    if (res.success) {
      setStatusMessage(`Produk "${product.name}" dihapus permanen.`);
      await loadData();
    } else {
      setStatusMessage(res.error || 'Gagal menghapus produk.');
    }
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

  const handleSubmitForm = async (event: FormEvent) => {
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
      isFeatured: true,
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
          ? `Popular Product "${name}" berhasil diperbarui.`
          : `Popular Product "${name}" berhasil ditambahkan dan aktif di Homepage.`
      );
      resetForm();
      setActivePanel('none');
      await loadData();
    } else {
      setStatusMessage(result.error || 'Gagal menyimpan Popular Product.');
    }
    setIsSubmitting(false);
  };

  return (
    <div className={styles.pageStack}>
      {/* KPI Cards */}
      <section className={styles.statsGrid4}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <Sparkles size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Popular Product</span>
            <strong className={styles.statValue}>{popularProducts.length}</strong>
            <span className={styles.statTrendUp}>Tampil di section Popular Home</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <LayoutTemplate size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Template Collection</span>
            <strong className={styles.statValue}>{regularProducts.length}</strong>
            <span className={styles.statTrendMuted}>
              Siap dijadikan Popular Product
            </span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconOrange}`}>
            <Boxes size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Stok Unit Popular</span>
            <strong className={styles.statValue}>{metrics.totalStock}</strong>
            <span className={styles.statTrendMuted}>Total unit siap jual</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconGreen}`}>
            <DollarSign size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Rata-Rata Harga</span>
            <strong className={styles.statValue}>
              {formatCurrency(metrics.avgPrice)}
            </strong>
            <span className={styles.statTrendMuted}>Produk unggulan toko</span>
          </div>
        </article>
      </section>

      {/* Template Picker Panel */}
      {activePanel === 'template' && (
        <section className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                Pilih dari Template Product / Collection
              </h2>
              <p className={styles.tableCardSub}>
                Ambil produk yang sudah terdaftar di Product / Collection untuk langsung dijadikan Popular atau disalin sebagai variasi baru.
              </p>
            </div>
            <button
              type="button"
              className={styles.actionIconBtn}
              onClick={() => setActivePanel('none')}
              aria-label="Tutup panel template"
            >
              <X size={16} />
            </button>
          </div>

          <div className={styles.tableFiltersBar} style={{ padding: '0 0 16px', marginBottom: 16 }}>
            <div className={styles.searchInputWrap}>
              <Search size={16} color="#9e9087" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari template produk..."
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredTemplates.length === 0 ? (
            <p className={styles.statusMessage}>
              Belum ada produk di Product / Collection untuk dijadikan template.
            </p>
          ) : (
            <div className={styles.folderGrid}>
              {filteredTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  style={{
                    border: '1px solid #eae3d8',
                    borderRadius: 12,
                    padding: 16,
                    background: '#fcfaf7',
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  <div className={styles.tdItemCell}>
                    {tpl.images[0] ? (
                      <img
                        src={tpl.images[0]}
                        alt={tpl.name}
                        className={styles.itemThumb}
                      />
                    ) : (
                      <div className={styles.listAvatarCircle}>RF</div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p className={styles.itemPrimary}>{tpl.name}</p>
                      <p className={styles.itemSecondary}>
                        {categoryMap.get(tpl.categoryId) || 'Koleksi'} •{' '}
                        {formatCurrency(tpl.price)}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {!tpl.isFeatured ? (
                      <button
                        type="button"
                        className={styles.btnSolid}
                        style={{ height: 34, fontSize: 12, flex: 1 }}
                        disabled={isSubmitting}
                        onClick={() => handlePromoteExistingProduct(tpl)}
                      >
                        <Star size={13} />
                        Jadikan Popular
                      </button>
                    ) : (
                      <span
                        className={`${styles.tableBadge} ${styles.badgeGreen}`}
                        style={{ height: 34, paddingInline: 12 }}
                      >
                        Sudah Popular
                      </span>
                    )}
                    <button
                      type="button"
                      className={styles.btnOutline}
                      style={{ height: 34, fontSize: 12 }}
                      onClick={() => handleCloneFromTemplate(tpl)}
                    >
                      <Copy size={13} />
                      Salin Template
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Manual / Cloned / Edit Popular Form */}
      {activePanel === 'form' && (
        <form onSubmit={handleSubmitForm} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                {editingId
                  ? `Edit Popular Product: ${name}`
                  : templateSourceName
                  ? `Salin Template "${templateSourceName}" ke Popular`
                  : 'Tambah Popular Product Baru (Manual)'}
              </h2>
              <p className={styles.tableCardSub}>
                Produk ini otomatis ditandai Popular (featured) dan muncul di section Popular Home &amp; Collection Shop.
              </p>
            </div>
            <button
              type="button"
              className={styles.actionIconBtn}
              onClick={() => {
                setActivePanel('none');
                resetForm();
              }}
              aria-label="Tutup form"
            >
              <X size={16} />
            </button>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Nama Popular Product</label>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId && !templateSourceName) {
                    setSlug(slugify(e.target.value));
                  }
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
              <label className={styles.label}>Kategori Koleksi</label>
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
              <label className={styles.label}>Upload Gambar Baru</label>
              <input
                type="file"
                accept="image/*"
                multiple
                className={styles.input}
                onChange={(e) => setImageFiles(Array.from(e.target.files ?? []))}
              />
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

            <div className={`${styles.field} ${styles.fieldFull}`}>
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
                  Galeri Gambar Saat Ini ({existingImages.length})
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
              <label className={styles.label}>Opsi Warna Kertas</label>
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
                    <span>{color.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Opsi Additional</label>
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
                    <span>{item.name}</span>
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
                setActivePanel('none');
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
                : 'Simpan Popular Product'}
            </button>
          </div>
        </form>
      )}

      {/* Popular Products Table */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar Popular Product</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredPopular.length} produk pilihan di Homepage &amp; Tab Popular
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
              className={styles.btnOutline}
              onClick={openTemplatePicker}
            >
              <LayoutTemplate size={15} />
              Tambah dari Template
            </button>
            <button
              type="button"
              className={styles.btnSolid}
              onClick={openManualCreate}
            >
              <Plus size={16} />
              Tambah Manual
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
                placeholder="Cari popular product..."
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
                Reset
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat popular products...</p>
        ) : filteredPopular.length === 0 ? (
          <p className={styles.statusMessage}>
            Belum ada Popular Product. Klik &ldquo;Tambah dari Template&rdquo; atau &ldquo;Tambah Manual&rdquo;.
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
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredPopular.map((product) => (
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
                      <span
                        className={`${styles.tableBadge} ${
                          product.stock <= 10 ? styles.badgeOrange : styles.badgeGreen
                        }`}
                      >
                        {product.stock} unit
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Edit produk"
                        onClick={() => handleEditPopular(product)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Keluarkan dari Popular Product"
                        onClick={() => handleRemoveFromPopular(product)}
                      >
                        <StarOff size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus produk permanen"
                        onClick={() => handleDeletePermanent(product)}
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
