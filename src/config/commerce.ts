import type { ShippingOption } from '@/models';

/**
 * Authoritative crafting/atelier assembly fee applied to every non-empty
 * Custom Bouquet Studio order. Shared across CustomBouquetView, CartController,
 * and CheckoutController so studio preview and cart/checkout totals never drift.
 */
export const CUSTOM_BOUQUET_CRAFT_FEE = 50_000;

export function calculateCustomBouquetPrice(
  items: ReadonlyArray<{ price: number }>
): number {
  if (items.length === 0) return 0;
  const elementsTotal = items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.price) || 0),
    0
  );
  return CUSTOM_BOUQUET_CRAFT_FEE + elementsTotal;
}

export interface CourierChoice extends ShippingOption {
  badge: string;
  icon: 'zap' | 'truck' | 'package';
}

/**
 * Authoritative courier options and rates shared by CheckoutView and
 * CheckoutController for server/controller-side shipping cost validation.
 */
export const COURIER_OPTIONS: CourierChoice[] = [
  {
    courier: 'RawFlower Express',
    service: 'Same-Day Hand Delivery',
    cost: 10_000,
    estimatedDays: 'Hari ini · 2–4 jam',
    badge: 'Rekomendasi Atelier',
    icon: 'truck',
  },
  {
    courier: 'GoSend Instant',
    service: 'Instant Bike Courier',
    cost: 22_000,
    estimatedDays: 'Kilat · 1–2 jam',
    badge: 'Tercepat',
    icon: 'zap',
  },
  {
    courier: 'JNE Regular',
    service: 'Boxed Bouquet Delivery',
    cost: 15_000,
    estimatedDays: 'Reguler · 1–2 hari',
    badge: 'Hemat',
    icon: 'package',
  },
];

export function findAuthoritativeCourier(
  courierName: string,
  serviceName: string
): CourierChoice | undefined {
  return COURIER_OPTIONS.find(
    (option) =>
      option.courier === courierName && option.service === serviceName
  );
}
