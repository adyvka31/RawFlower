'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent,
} from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Layers,
  Minus,
  Plus,
  Redo2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { CUSTOM_BOUQUET_CRAFT_FEE } from '@/config/commerce';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/format';
import type { CustomItem, CustomItemType, DroppedCustomItem } from '@/models';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import {
  AnnouncementBar,
  CartDrawer,
  StoreNavbar,
} from '@/views/components/StoreShell';
import styles from './CustomBouquetView.module.css';

interface CustomBouquetViewProps {
  items: CustomItem[];
}

const TABS: Array<{ key: CustomItemType; label: string }> = [
  { key: 'flower', label: 'Flower' },
  { key: 'paper', label: 'Paper' },
  { key: 'bow', label: 'Bow' },
  { key: 'additional', label: 'Extra' },
];

const BASE_CRAFT_FEE = CUSTOM_BOUQUET_CRAFT_FEE;

function clampStageCoord(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

interface StudioCanvasProps {
  placed: DroppedCustomItem[];
  selectedId: string | null;
  zoom: number;
  canUndo: boolean;
  canRedo: boolean;
  onSelectNode: (id: string | null) => void;
  onDropNewItem: (item: CustomItem, xPct: number, yPct: number) => void;
  onMoveNodeStart: () => void;
  onMoveNode: (instanceId: string, xPct: number, yPct: number) => void;
  onBringForward: (instanceId: string) => void;
  onRemoveNode: (instanceId: string) => void;
  onClearAll: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomChange: (nextZoom: number) => void;
}

function StudioCanvas({
  placed,
  selectedId,
  zoom,
  canUndo,
  canRedo,
  onSelectNode,
  onDropNewItem,
  onMoveNodeStart,
  onMoveNode,
  onBringForward,
  onRemoveNode,
  onClearAll,
  onUndo,
  onRedo,
  onZoomChange,
}: StudioCanvasProps) {
  const stageInnerRef = useRef<HTMLDivElement>(null);
  const draggingNodeId = useRef<string | null>(null);
  const didMoveRef = useRef(false);
  const [dragOver, setDragOver] = useState(false);

  const getStagePercentCoords = (clientX: number, clientY: number) => {
    const el = stageInnerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: clampStageCoord(((clientX - rect.left) / rect.width) * 100, 14, 86),
      y: clampStageCoord(((clientY - rect.top) / rect.height) * 100, 14, 84),
    };
  };

  const handleDropOnStage = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);

    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;

    try {
      const item = JSON.parse(raw) as CustomItem;
      const coords = getStagePercentCoords(e.clientX, e.clientY);
      onDropNewItem(item, coords?.x ?? 50, coords?.y ?? 45);
    } catch {
      // Ignore malformed drop payload
    }
  };

  const handleNodePointerDown = (
    e: PointerEvent<HTMLDivElement>,
    instanceId: string
  ) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingNodeId.current = instanceId;
    didMoveRef.current = false;
    onSelectNode(instanceId);
  };

  const handleNodePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const activeId = draggingNodeId.current;
    if (!activeId) return;
    const coords = getStagePercentCoords(e.clientX, e.clientY);
    if (!coords) return;
    if (!didMoveRef.current) {
      didMoveRef.current = true;
      onMoveNodeStart();
    }
    onMoveNode(activeId, coords.x, coords.y);
  };

  const handleNodePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (draggingNodeId.current) {
      draggingNodeId.current = null;
      didMoveRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  return (
    <section className={styles.canvasColumn} aria-label="Kanvas desain buket">
      <div
        className={`${styles.stageCard} ${
          dragOver ? styles.stageCardActive : ''
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDropOnStage}
      >
        <Image
          src={ASSETS.textures.popularCardFrame.image}
          alt=""
          aria-hidden="true"
          sizes="(max-width: 1040px) 94vw, 900px"
          className={styles.stageFrameBg}
        />

        <div className={styles.stageTopBar}>
          <span className={styles.canvasHint}>
            <Sparkles size={13} aria-hidden="true" />
            <span>
              Seret atau klik item di kanan, lalu geser langsung posisi elemen
              di buket
            </span>
          </span>

          <span className={styles.stageStatusPill}>
            {placed.length} elemen aktif
          </span>
        </div>

        <div
          className={styles.dropStage}
          onClick={() => onSelectNode(null)}
        >
          <div
            ref={stageInnerRef}
            className={styles.bouquetStageInner}
            style={{ transform: `scale(${zoom})` }}
          >
            <Image
              src={ASSETS.builder.wrappingBase.image}
              alt={ASSETS.builder.wrappingBase.alt}
              className={styles.basePaperImg}
              priority
            />

            {placed.map((node) => {
              const selected = selectedId === node.instanceId;
              return (
                <div
                  key={node.instanceId}
                  onPointerDown={(e) =>
                    handleNodePointerDown(e, node.instanceId)
                  }
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={handleNodePointerUp}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectNode(node.instanceId);
                  }}
                  className={`${styles.droppedNode} ${
                    selected ? styles.droppedNodeSelected : ''
                  }`}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    zIndex: node.zIndex,
                  }}
                  title={`${node.name} — geser untuk atur posisi`}
                >
                  <img
                    src={node.imageUrl}
                    alt={node.name}
                    className={styles.droppedNodeImg}
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.stageBottomBar}>
          <div className={styles.toolGroup} aria-label="Kontrol zoom kanvas">
            <button
              type="button"
              className={styles.canvasToolBtn}
              aria-label="Perkecil kanvas"
              disabled={zoom <= 0.7}
              onClick={() =>
                onZoomChange(Math.max(0.7, Number((zoom - 0.1).toFixed(1))))
              }
            >
              <Minus size={14} />
            </button>
            <span className={styles.zoomLabel}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              className={styles.canvasToolBtn}
              aria-label="Perbesar kanvas"
              disabled={zoom >= 1.3}
              onClick={() =>
                onZoomChange(Math.min(1.3, Number((zoom + 0.1).toFixed(1))))
              }
            >
              <Plus size={14} />
            </button>
          </div>

          <div className={styles.toolGroup} aria-label="Kontrol riwayat kanvas">
            <button
              type="button"
              className={styles.canvasToolBtn}
              aria-label="Undo"
              disabled={!canUndo}
              onClick={onUndo}
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              className={styles.canvasToolBtn}
              aria-label="Redo"
              disabled={!canRedo}
              onClick={onRedo}
            >
              <Redo2 size={14} />
            </button>
            <button
              type="button"
              className={styles.canvasToolBtn}
              aria-label="Reset kanvas"
              disabled={placed.length === 0}
              onClick={onClearAll}
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Active Layers Tray */}
      <div className={styles.trayPanel}>
        <div className={styles.trayHeader}>
          <span className={styles.trayTitle}>
            Lapisan Buket ({placed.length})
          </span>

          {selectedId && (
            <div className={styles.trayHeaderActions}>
              <button
                type="button"
                className={styles.layerActionBtn}
                onClick={() => onBringForward(selectedId)}
              >
                <Layers size={12} />
                <span>Majukan Layer</span>
              </button>
              <button
                type="button"
                className={styles.layerActionBtn}
                onClick={() => onRemoveNode(selectedId)}
              >
                <Trash2 size={12} />
                <span>Hapus</span>
              </button>
            </div>
          )}
        </div>

        <div className={styles.trayBar} aria-label="Daftar elemen buket aktif">
          {placed.length === 0 ? (
            <p className={styles.trayEmpty}>
              Kanvas masih kosong. Tambahkan Flower, Paper, Bow, atau Extra
              untuk mulai merangkai.
            </p>
          ) : (
            placed.map((item) => {
              const selected = selectedId === item.instanceId;
              return (
                <div
                  key={item.instanceId}
                  onClick={() => onSelectNode(item.instanceId)}
                  className={`${styles.trayCard} ${
                    selected ? styles.trayCardSelected : ''
                  }`}
                >
                  <button
                    type="button"
                    className={styles.trayRemoveBtn}
                    aria-label={`Hapus ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveNode(item.instanceId);
                    }}
                  >
                    <X size={11} />
                  </button>
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className={styles.trayThumb}
                  />
                  <p className={styles.trayName}>{item.name}</p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

interface StudioPaletteProps {
  items: CustomItem[];
  activeTab: CustomItemType;
  placedCount: number;
  basePrice: number;
  itemsPrice: number;
  totalPrice: number;
  bouquetLabel: string;
  saving: boolean;
  feedback: { type: 'success' | 'error'; text: string } | null;
  onSelectTab: (tab: CustomItemType) => void;
  onDragStartItem: (e: DragEvent<HTMLElement>, item: CustomItem) => void;
  onClickAddItem: (item: CustomItem) => void;
  onBouquetLabelChange: (value: string) => void;
  onAddToCart: (goCheckout: boolean) => void;
}

function StudioPalette({
  items,
  activeTab,
  placedCount,
  basePrice,
  itemsPrice,
  totalPrice,
  bouquetLabel,
  saving,
  feedback,
  onSelectTab,
  onDragStartItem,
  onClickAddItem,
  onBouquetLabelChange,
  onAddToCart,
}: StudioPaletteProps) {
  const countsByType = useMemo(() => {
    const map: Record<CustomItemType, number> = {
      paper: 0,
      flower: 0,
      bow: 0,
      additional: 0,
    };
    for (const item of items) {
      map[item.type] += 1;
    }
    return map;
  }, [items]);

  const tabItems = useMemo(
    () => items.filter((item) => item.type === activeTab),
    [items, activeTab]
  );

  return (
    <aside className={styles.paletteColumn}>
      <div className={styles.paletteTop}>
        <p className={styles.eyebrow}>Raw Flower Atelier</p>
        <h1 className={styles.panelHeading}>
          Custom{' '}
          <span className={styles.panelHeadingItalic}>Bouquet</span>
        </h1>
        <p className={styles.panelSubheading}>
          Pilih elemen favorit Anda lalu klik atau seret langsung ke kanvas
          sebelah kiri.
        </p>

        <div className={styles.tabBar} role="tablist" aria-label="Kategori elemen">
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectTab(tab.key)}
                className={`${styles.tabBtn} ${
                  active ? styles.tabBtnActive : ''
                }`}
              >
                {tab.label} ({countsByType[tab.key]})
              </button>
            );
          })}
        </div>

        <div key={activeTab} className={styles.itemGrid}>
          {tabItems.map((item, idx) => (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => onDragStartItem(e, item)}
              onClick={() => onClickAddItem(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClickAddItem(item);
                }
              }}
              className={styles.paletteCard}
              style={{ animationDelay: `${Math.min(idx, 7) * 40}ms` }}
            >
              <span className={styles.paletteAddTag} aria-hidden="true">
                <Plus size={12} />
              </span>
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
        <label className={styles.labelField}>
          <span className={styles.labelCaption}>Nama Rangkaian (Opsional)</span>
          <input
            type="text"
            maxLength={50}
            placeholder="Misal: Buket Ulang Tahun"
            value={bouquetLabel}
            onChange={(e) => onBouquetLabelChange(e.target.value)}
            className={styles.labelInput}
          />
        </label>

        <div className={styles.priceBreakdown}>
          <div className={styles.priceSubRow}>
            <span>Jasa Rangkai Studio</span>
            <span>{formatCurrency(basePrice)}</span>
          </div>
          <div className={styles.priceSubRow}>
            <span>Elemen Dipilih ({placedCount})</span>
            <span>{formatCurrency(itemsPrice)}</span>
          </div>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.priceLabel}>Total Estimasi</span>
          <span className={styles.priceValue}>{formatCurrency(totalPrice)}</span>
        </div>

        <div className={styles.actionBtns}>
          <button
            type="button"
            className={styles.addBtn}
            disabled={saving}
            onClick={() => onAddToCart(false)}
          >
            <ShoppingBag size={14} />
            <span>{saving ? 'Menyimpan...' : 'Add to Cart'}</span>
          </button>

          <button
            type="button"
            className={styles.checkoutSubBtn}
            disabled={saving}
            onClick={() => onAddToCart(true)}
          >
            <span>Checkout Langsung</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {feedback && (
          <div
            className={`${styles.feedbackBanner} ${
              feedback.type === 'error' ? styles.feedbackBannerError : ''
            }`}
            role="status"
          >
            <span className={styles.feedbackText}>
              {feedback.type === 'success' ? (
                <CheckCircle2 size={14} />
              ) : (
                <AlertCircle size={14} />
              )}
              <span>{feedback.text}</span>
            </span>
            {feedback.type === 'success' && (
              <Link href="/cart" className={styles.feedbackLink}>
                Keranjang
              </Link>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

export function CustomBouquetView({ items }: CustomBouquetViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { addCustomBouquet } = useCart();

  const [activeTab, setActiveTab] = useState<CustomItemType>('flower');
  const [placed, setPlaced] = useState<DroppedCustomItem[]>([]);
  const [undoStack, setUndoStack] = useState<DroppedCustomItem[][]>([]);
  const [redoStack, setRedoStack] = useState<DroppedCustomItem[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bouquetLabel, setBouquetLabel] = useState('');
  const [zoom, setZoom] = useState(1);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const commitPlacedState = (next: DroppedCustomItem[]) => {
    setUndoStack((prev) => [...prev, placed]);
    setRedoStack([]);
    setPlaced(next);
  };

  const pushDropItem = (item: CustomItem, xPct: number, yPct: number) => {
    const newEntry: DroppedCustomItem = {
      instanceId: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemId: item.id,
      type: item.type,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
      x: clampStageCoord(xPct, 14, 86),
      y: clampStageCoord(yPct, 14, 84),
      zIndex: item.zIndex ?? 3,
    };
    commitPlacedState([...placed, newEntry]);
    setSelectedId(newEntry.instanceId);
    setFeedback(null);
  };

  const handleDragStart = (e: DragEvent<HTMLElement>, item: CustomItem) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
  };

  const handleClickAdd = (item: CustomItem) => {
    const offsetX = (placed.length % 5) * 6 - 12;
    const offsetY = (placed.length % 3) * 6 - 6;
    pushDropItem(item, 50 + offsetX, 44 + offsetY);
  };

  const handleMoveNodeStart = () => {
    setUndoStack((prev) => [...prev, placed]);
    setRedoStack([]);
  };

  const handleMoveNode = (instanceId: string, xPct: number, yPct: number) => {
    setPlaced((prev) =>
      prev.map((node) =>
        node.instanceId === instanceId ? { ...node, x: xPct, y: yPct } : node
      )
    );
  };

  const handleBringForward = (instanceId: string) => {
    const maxZ = placed.reduce((acc, item) => Math.max(acc, item.zIndex), 3);
    commitPlacedState(
      placed.map((node) =>
        node.instanceId === instanceId ? { ...node, zIndex: maxZ + 1 } : node
      )
    );
  };

  const handleRemove = (instanceId: string) => {
    commitPlacedState(placed.filter((item) => item.instanceId !== instanceId));
    if (selectedId === instanceId) {
      setSelectedId(null);
    }
  };

  const handleClearAll = () => {
    if (placed.length === 0) return;
    commitPlacedState([]);
    setSelectedId(null);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, placed]);
    setPlaced(previous);
    setSelectedId(null);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, placed]);
    setPlaced(next);
    setSelectedId(null);
  };

  const basePrice = placed.length > 0 ? BASE_CRAFT_FEE : 0;
  const itemsPrice = useMemo(
    () => placed.reduce((sum, item) => sum + item.price, 0),
    [placed]
  );
  const totalPrice = basePrice + itemsPrice;

  const handleAddToCart = async (goCheckout = false) => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    if (placed.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Tambahkan minimal 1 elemen bunga atau kertas terlebih dahulu.',
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    const label = bouquetLabel.trim() || 'Custom Bouquet Studio';
    const res = await addCustomBouquet(placed, label);
    setSaving(false);

    if (res.success) {
      if (goCheckout) {
        router.push('/checkout');
      } else {
        setFeedback({
          type: 'success',
          text: `${label} berhasil masuk keranjang!`,
        });
      }
    } else {
      setFeedback({
        type: 'error',
        text: res.error ?? 'Gagal menyimpan custom bouquet.',
      });
    }
  };

  return (
    <>
      <AnnouncementBar />
      <StoreNavbar />
      <div className={styles.studioShell}>
        <Image
          src={ASSETS.textures.parchmentBg.image}
          alt=""
          aria-hidden="true"
          sizes="100vw"
          className={styles.studioBgTexture}
        />

        <main id="main-content" className={styles.workspace}>
          <ScrollReveal staggerIndex={0} className={styles.revealColumn}>
            <StudioCanvas
              placed={placed}
              selectedId={selectedId}
              zoom={zoom}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              onSelectNode={setSelectedId}
              onDropNewItem={pushDropItem}
              onMoveNodeStart={handleMoveNodeStart}
              onMoveNode={handleMoveNode}
              onBringForward={handleBringForward}
              onRemoveNode={handleRemove}
              onClearAll={handleClearAll}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onZoomChange={setZoom}
            />
          </ScrollReveal>

          <ScrollReveal staggerIndex={1} className={styles.revealColumn}>
            <StudioPalette
              items={items}
              activeTab={activeTab}
              placedCount={placed.length}
              basePrice={basePrice}
              itemsPrice={itemsPrice}
              totalPrice={totalPrice}
              bouquetLabel={bouquetLabel}
              saving={saving}
              feedback={feedback}
              onSelectTab={setActiveTab}
              onDragStartItem={handleDragStart}
              onClickAddItem={handleClickAdd}
              onBouquetLabelChange={setBouquetLabel}
              onAddToCart={(goCheckout) => void handleAddToCart(goCheckout)}
            />
          </ScrollReveal>
        </main>
      </div>
      <CartDrawer />
    </>
  );
}
