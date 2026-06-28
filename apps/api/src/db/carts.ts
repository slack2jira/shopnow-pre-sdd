// apps/api/src/db/carts.ts
import { Cart, CartItem } from '@shopnow/types';
import { randomUUID } from 'crypto';

const carts = new Map<string, Cart>();

export function createCart(): Cart {
  const cart: Cart = { id: randomUUID(), items: [] };
  carts.set(cart.id, cart);
  return cart;
}

export function getCart(id: string): Cart | undefined {
  return carts.get(id);
}

export function addItemToCart(cartId: string, item: CartItem): Cart | undefined {
  const cart = carts.get(cartId);
  if (!cart) return undefined;

  const existing = cart.items.find((i) => i.productId === item.productId);
  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.items.push(item);
  }
  return cart;
}

/**
 * Sets a cart line item to an exact quantity (Blinkit-style stepper).
 * Setting quantity to 0 or less removes the item entirely.
 */
export function setItemQuantity(cartId: string, productId: string, quantity: number): Cart | undefined {
  const cart = carts.get(cartId);
  if (!cart) return undefined;

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.productId !== productId);
    return cart;
  }

  const existing = cart.items.find((i) => i.productId === productId);
  if (existing) {
    existing.quantity = quantity;
  } else {
    cart.items.push({ productId, quantity });
  }
  return cart;
}

export function removeItemFromCart(cartId: string, productId: string): Cart | undefined {
  const cart = carts.get(cartId);
  if (!cart) return undefined;
  cart.items = cart.items.filter((i) => i.productId !== productId);
  return cart;
}

export function clearCart(cartId: string): Cart | undefined {
  const cart = carts.get(cartId);
  if (!cart) return undefined;
  cart.items = [];
  return cart;
}
