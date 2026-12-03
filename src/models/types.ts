export type UserRole = 'customer' | 'admin';

export type CustomItemType = 'paper' | 'flower' | 'bow' | 'additional';

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'preparing'
  | 'shipping'
  | 'delivered'
  | 'cancelled';

export interface TimestampFields {
  createdAt: string;
  updatedAt: string;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
