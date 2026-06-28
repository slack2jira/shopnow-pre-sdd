// packages/types/src/index.ts
// Shared domain types for ShopNow.
// Pre-SDD: only the entities needed for catalogue browsing, cart, and checkout.
// No search/filter/sort types yet — those arrive with the Product Search & Filtering spec.

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  rating: number; // 0-5
  imageUrl: string;
  /** Another product's id to display if this product's image fails to load. */
  fallbackProductId?: string;
  inStock: boolean;
  createdAt: string; // ISO date
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface Order {
  id: string;
  cartId: string;
  totalCents: number;
  status: 'awaiting_payment' | 'paid' | 'shipped' | 'cancelled';
  createdAt: string;
}

// Generic JSON:API-ish envelope used across the API
export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}
