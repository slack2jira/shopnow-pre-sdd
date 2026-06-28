// apps/web/src/api/client.ts
import { ApiResponse, Product, Cart, Order } from '@shopnow/types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error?.message ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export function fetchProducts(limit = 24, offset = 0): Promise<ApiResponse<Product[]>> {
  return request(`/products?limit=${limit}&offset=${offset}`);
}

export function fetchProduct(id: string): Promise<ApiResponse<Product>> {
  return request(`/products/${id}`);
}

export function createCart(): Promise<ApiResponse<Cart>> {
  return request('/carts', { method: 'POST' });
}

export function fetchCart(cartId: string): Promise<ApiResponse<Cart>> {
  return request(`/carts/${cartId}`);
}

export function addToCart(
  cartId: string,
  productId: string,
  quantity: number
): Promise<ApiResponse<Cart>> {
  return request(`/carts/${cartId}/items`, {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function removeFromCart(cartId: string, productId: string): Promise<ApiResponse<Cart>> {
  return request(`/carts/${cartId}/items/${productId}`, { method: 'DELETE' });
}

// Sets a line item to an exact quantity (Blinkit-style +/- stepper).
// quantity <= 0 removes the item.
export function setCartItemQuantity(
  cartId: string,
  productId: string,
  quantity: number
): Promise<ApiResponse<Cart>> {
  return request(`/carts/${cartId}/items/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export function checkout(cartId: string): Promise<ApiResponse<Order>> {
  return request('/checkout', {
    method: 'POST',
    body: JSON.stringify({ cartId }),
  });
}

export function fetchOrder(orderId: string): Promise<ApiResponse<Order>> {
  return request(`/orders/${orderId}`);
}

export function payOrder(orderId: string): Promise<ApiResponse<Order>> {
  return request(`/orders/${orderId}/pay`, { method: 'POST' });
}
