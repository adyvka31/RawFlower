'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AddProductCartPayload } from '@/controllers/Cart.controller';
import type { ActionResult, Cart, CartItem, DroppedCustomItem } from '@/models';
import { useAuth } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  total: number;
  itemCount: number;
  loading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addProduct: (payload: AddProductCartPayload) => Promise<ActionResult<Cart>>;
  addCustomBouquet: (
    customItems: DroppedCustomItem[],
    label?: string
  ) => Promise<ActionResult<Cart>>;
  updateQuantity: (itemId: string, qty: number) => Promise<ActionResult<Cart>>;
  removeItem: (itemId: string) => Promise<ActionResult<Cart>>;
  clearCart: () => Promise<ActionResult>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const loadCartController = () =>
  import('@/controllers/Cart.controller').then((m) => m.CartController);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setItems([]);
      return;
    }

    setLoading(true);
    void loadCartController().then(async (CartController) => {
      const res = await CartController.getCart(user.uid);
      if (!active) return;
      if (res.success && res.data) {
        setItems(res.data.items);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const requireUserId = useCallback((): string | null => {
    return user?.uid ?? null;
  }, [user]);

  const addProduct = useCallback(
    async (payload: AddProductCartPayload): Promise<ActionResult<Cart>> => {
      const uid = requireUserId();
      if (!uid) {
        return {
          success: false,
          error: 'Silakan masuk terlebih dahulu untuk menambahkan ke keranjang.',
        };
      }
      const CartController = await loadCartController();
      const res = await CartController.addProductToCart(uid, payload);
      if (res.success && res.data) {
        setItems(res.data.items);
        setIsDrawerOpen(true);
      }
      return res;
    },
    [requireUserId]
  );

  const addCustomBouquet = useCallback(
    async (
      customItems: DroppedCustomItem[],
      label?: string
    ): Promise<ActionResult<Cart>> => {
      const uid = requireUserId();
      if (!uid) {
        return {
          success: false,
          error: 'Silakan masuk terlebih dahulu untuk menyimpan custom bouquet.',
        };
      }
      const CartController = await loadCartController();
      const res = await CartController.addCustomBouquetToCart(
        uid,
        customItems,
        label
      );
      if (res.success && res.data) {
        setItems(res.data.items);
        setIsDrawerOpen(true);
      }
      return res;
    },
    [requireUserId]
  );

  const updateQuantity = useCallback(
    async (itemId: string, qty: number): Promise<ActionResult<Cart>> => {
      const uid = requireUserId();
      if (!uid) {
        return { success: false, error: 'Silakan masuk terlebih dahulu.' };
      }
      const CartController = await loadCartController();
      const res = await CartController.updateItemQuantity(uid, itemId, qty);
      if (res.success && res.data) setItems(res.data.items);
      return res;
    },
    [requireUserId]
  );

  const removeItem = useCallback(
    async (itemId: string): Promise<ActionResult<Cart>> => {
      const uid = requireUserId();
      if (!uid) {
        return { success: false, error: 'Silakan masuk terlebih dahulu.' };
      }
      const CartController = await loadCartController();
      const res = await CartController.removeItem(uid, itemId);
      if (res.success && res.data) setItems(res.data.items);
      return res;
    },
    [requireUserId]
  );

  const clearCart = useCallback(async (): Promise<ActionResult> => {
    const uid = requireUserId();
    if (!uid) {
      return { success: false, error: 'Silakan masuk terlebih dahulu.' };
    }
    const CartController = await loadCartController();
    const res = await CartController.clearCart(uid);
    if (res.success) setItems([]);
    return res;
  }, [requireUserId]);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      total,
      itemCount,
      loading,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addProduct,
      addCustomBouquet,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      total,
      itemCount,
      loading,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addProduct,
      addCustomBouquet,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return context;
}
