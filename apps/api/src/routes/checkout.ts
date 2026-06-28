// apps/api/src/routes/checkout.ts
// Pre-SDD checkout: sums cart line items against the in-memory product
// list and creates an order. No payment integration, no inventory
// locking, no tax/shipping calc — deliberately minimal "before" state.

import { Router, Request, Response } from 'express';
import { ApiResponse, Order } from '@shopnow/types';
import { getCart } from '../db/carts';
import { findProductById } from '../db/products';
import { createOrder } from '../db/orders';

export const checkoutRouter = Router();

checkoutRouter.post('/checkout', (req: Request, res: Response) => {
  const { cartId } = req.body as { cartId?: string };
  if (!cartId) {
    return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'cartId is required' } });
  }

  const cart = getCart(cartId);
  if (!cart) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Cart not found' } });
  }
  if (cart.items.length === 0) {
    return res.status(400).json({ error: { code: 'EMPTY_CART', message: 'Cart has no items' } });
  }

  let totalCents = 0;
  for (const item of cart.items) {
    const product = findProductById(item.productId);
    if (!product) {
      return res.status(400).json({
        error: { code: 'INVALID_PRODUCT', message: `Unknown product ${item.productId}` },
      });
    }
    totalCents += product.priceCents * item.quantity;
  }

  const order = createOrder(cartId, totalCents);
  const body: ApiResponse<Order> = { data: order };
  res.status(201).json(body);
});
