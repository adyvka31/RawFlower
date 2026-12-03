'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useRef, useState, type DragEvent } from 'react';
import { Minus, Plus, Redo2, Undo2, X } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { CustomBouquetController } from '@/controllers';
import { formatCurrency } from '@/lib/format';
import type { CustomItem, CustomItemType, DroppedCustomItem } from '@/models';
import { AnnouncementBar, CartDrawer, StoreNavbar } from '@/views/components/StoreShell';
import styles from './CustomBouquetView.module.css';

interface CustomBouquetViewProps {
  items: CustomItem[];
}

const TABS: Array<{ key: CustomItemType; label: string }> = [
  { key: 'paper', label: 'Paper' },
  { key: 'flower', label: 'Flower' },
  { key: 'bow', label: 'Bow' },
  { key: 'additional', label: 'Additional' },
];

export function CustomBouquetView({ items }: CustomBouquetViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { addCustomBouquet } = useCart();

  const stageRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<CustomItemType>('flower');
  const [placed, setPlaced] = useState<DroppedCustomItem[]>([]);
  const [redoStack, setRedoStack] = useState<DroppedCustomItem[][]>([]);
  const [zoom, setZoom] = useState(1);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const tabItems = items.filter((item) => item.type === activeTab);
  const basePrice = placed.length > 0 ? 50000 : 0;
  const totalPrice =
    basePrice + CustomBouquetController.calculateBouquetTotal(placed);

  const pushDropItem = (item: CustomItem, xPct: number, yPct: number) => {
    const newEntry: DroppedCustomItem = {
      instanceId: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemId: item.id,
      type: item.type,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
      x: Math.min(82, Math.max(18, xPct)),
      y: Math.min(80, Math.max(18, yPct)),
      zIndex: item.zIndex ?? 3,
    };
    setRedoStack([]);
    setPlaced((prev) => [...prev, newEntry]);
  };

  const handleDragStart = (e: DragEvent<HTMLElement>, item: CustomItem) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
  };

  const handleDropOnStage = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);

    const raw = e.dataTransfer.getData('application/json');
    if (!raw || !stageRef.current) return;

    try {
      const item = JSON.parse(raw) as CustomItem;
      const rect = stageRef.current.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      pushDropItem(item, xPct, yPct);
    } catch {
      // Ignore malformed drop payload
    }
  };

  const handleClickAdd = (item: CustomItem) => {
    const offset = (placed.length % 5) * 6 - 12;
    pushDropItem(item, 50 + offset, 42 + ((placed.length % 3) * 6 - 6));
  };

  const handleRemove = (instanceId: string) => {
    setRedoStack([]);
    setPlaced((prev) => prev.filter((item) => item.instanceId !== instanceId));
  };

  const handleUndo = () => {
    if (placed.length === 0) return;
    setRedoStack((prev) => [...prev, placed]);
    setPlaced((prev) => prev.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setPlaced(next);
  };

  const handleAddToCart = async (goCheckout = false) => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    if (placed.length === 0) {
      setFeedback('Seret atau klik minimal 1 item bunga/kertas terlebih dahulu.');
      return;
    }

    setSaving(true);
    setFeedback('');
    const res = await addCustomBouquet(placed, 'Custom Bouquet Studio');
    setSaving(false);

    if (res.success) {
      if (goCheckout) {
        router.push('/checkout');
      } else {
        setFeedback('Custom bouquet berhasil ditambahkan ke keranjang!');
      }
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <>
      <AnnouncementBar />
      <StoreNavbar />
      <main className={styles.workspace}>
        {/* Left Canvas + Bottom Tray */}
        <section className={styles.canvasColumn}>
          <div
            ref={stageRef}
            className={`${styles.dropStage} ${dragOver ? styles.dropStageActive : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDropOnStage}
          >
            <span className={styles.canvasHint}>
              Drag & Drop atau klik item di sebelah kanan ke area buket
            </span>

            <div
              className={styles.bouquetStageInner}
              style={{ transform: `scale(${zoom})` }}
            >
              <Image
                src={ASSETS.builder.wrappingBase.image}
                alt={ASSETS.builder.wrappingBase.alt}
                className={styles.basePaperImg}
                priority
              />

              {placed.map((node) => (
                <div
                  key={node.instanceId}
                  className={styles.droppedNode}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    zIndex: node.zIndex,
                  }}
                  title={`${node.name} (klik × di bawah untuk hapus)`}
                >
                  <img
                    src={node.imageUrl}
                    alt={node.name}
                    className={styles.droppedNodeImg}
                  />
                </div>
              ))}
            </div>

            <div className={styles.zoomControls}>
              <button
                type="button"
                className={styles.canvasToolBtn}
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(1))))}
              >
                <Plus size={15} />
              </button>
              <button
                type="button"
                className={styles.canvasToolBtn}
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(1))))}
              >
                <Minus size={15} />
              </button>
            </div>

            <div className={styles.historyControls}>
              <button
                type="button"
                className={styles.canvasToolBtn}
                aria-label="Undo"
                onClick={handleUndo}
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                className={styles.canvasToolBtn}
                aria-label="Redo"
                onClick={handleRedo}
              >
                <Redo2 size={15} />
              </button>
            </div>
          </div>

          {/* Bottom Dropped Items Tray */}
          <div className={styles.trayBar} aria-label="Dropped bouquet items">
            {placed.length === 0 ? (
              <p className={styles.trayEmpty}>
                Belum ada item di kanvas. Tambahkan Paper, Flower, Bow, atau Additional.
              </p>
            ) : (
              placed.map((item) => (
                <div key={item.instanceId} className={styles.trayCard}>
                  <button
                    type="button"
                    className={styles.trayRemoveBtn}
                    aria-label={`Remove ${item.name}`}
                    onClick={() => handleRemove(item.instanceId)}
                  >
                    <X size={12} />
                  </button>
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className={styles.trayThumb}
                  />
                  <p className={styles.trayName}>{item.name}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Item Picker Panel */}
        <aside className={styles.paletteColumn}>
          <div className={styles.paletteTop}>
            <h1 className={styles.panelHeading}>Custom Bouquet</h1>

            <div className={styles.tabBar} role="tablist">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`${styles.tabBtn} ${
                    activeTab === tab.key ? styles.tabBtnActive : ''
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className={styles.itemGrid}>
              {tabItems.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item)}
                  onClick={() => handleClickAdd(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleClickAdd(item);
                  }}
                  className={styles.paletteCard}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className={styles.paletteImg}
                  />
                  <span className={styles.paletteName}>{item.name}</span>
                  <span className={styles.palettePrice}>
                    {formatCurrency(item.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.summaryBar}>
            <div className={styles.priceRow}>
              <span>Price :</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>

            <div className={styles.actionBtns}>
              <button
                type="button"
                className={styles.addBtn}
                disabled={saving}
                onClick={() => void handleAddToCart(false)}
              >
                {saving ? 'Saving...' : 'Add to cart'}
              </button>
              <button
                type="button"
                className={styles.checkoutSubBtn}
                disabled={saving}
                onClick={() => void handleAddToCart(true)}
              >
                Checkout Directly
              </button>
            </div>

            {feedback && <p className={styles.statusMsg}>{feedback}</p>}
          </div>
        </aside>
      </main>
      <CartDrawer />
    </>
  );
}
