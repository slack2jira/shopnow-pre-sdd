// apps/web/src/hooks/useCart.ts
// Manages cart lifecycle and full cart contents. Quantity changes go
// through setQuantity (exact value, Blinkit-style) rather than only
// incrementing, so the product card stepper and the cart drawer stay
// in sync with the same source of truth.

import { useCallback, useEffect, useState } from 'react';
import { Cart } from '@shopnow/types';
import {
  createCart,
  addToCart,
  setCartItemQuantity,
  removeFromCart,
  fetchCart,
} from '../api/client';

export function useCart() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    createCart()
      .then((res) => setCart(res.data))
      .catch(() => setCart(null));
  }, []);

  const refresh = useCallback(async () => {
    if (!cart) return;
    const res = await fetchCart(cart.id);
    setCart(res.data);
  }, [cart]);

  const add = useCallback(
    async (productId: string, quantity = 1) => {
      if (!cart) return;
      setLoading(true);
      try {
        const res = await addToCart(cart.id, productId, quantity);
        setCart(res.data);
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  // Sets an exact quantity for a line item. quantity <= 0 removes it.
  // Used by the +/- stepper on the product card and in the cart drawer.
  const setQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!cart) return;
      setLoading(true);
      try {
        const res = await setCartItemQuantity(cart.id, productId, quantity);
        setCart(res.data);
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  const remove = useCallback(
    async (productId: string) => {
      if (!cart) return;
      setLoading(true);
      try {
        const res = await removeFromCart(cart.id, productId);
        setCart(res.data);
      } finally {
        setLoading(false);
      }
    },
    [cart]
  );

  const getQuantity = useCallback(
    (productId: string) => cart?.items.find((i) => i.productId === productId)?.quantity ?? 0,
    [cart]
  );

  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return {
    cartId: cart?.id ?? null,
    cart,
    itemCount,
    loading,
    add,
    setQuantity,
    remove,
    getQuantity,
    refresh,
    setCart,
  };
}
