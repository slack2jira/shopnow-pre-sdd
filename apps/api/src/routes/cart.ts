// apps/api/src/routes/cart.ts
import { Router, Request, Response } from 'express';
import { ApiResponse, Cart } from '@shopnow/types';
import {
  createCart,
  getCart,
  addItemToCart,
  setItemQuantity,
  removeItemFromCart,
} from '../db/carts';

export const cartRouter = Router();

cartRouter.post('/carts', (_req: Request, res: Response) => {
  const cart = createCart();
  const body: ApiResponse<Cart> = { data: cart };
  res.status(201).json(body);
});

cartRouter.get('/carts/:id', (req: Request, res: Response) => {
  const cart = getCart(req.params.id);
  if (!cart) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Cart not found' } });
  }
  const body: ApiResponse<Cart> = { data: cart };
  res.json(body);
});

cartRouter.post('/carts/:id/items', (req: Request, res: Response) => {
  const { productId, quantity } = req.body as { productId?: string; quantity?: number };

  if (!productId || !quantity || quantity < 1) {
    return res.status(400).json({
      error: { code: 'INVALID_INPUT', message: 'productId and a positive quantity are required' },
    });
  }

  const cart = addItemToCart(req.params.id, { productId, quantity });
  if (!cart) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Cart not found' } });
  }
  const body: ApiResponse<Cart> = { data: cart };
  res.json(body);
});

// Sets a line item to an exact quantity. Used by the quantity stepper on
// the product card (Blinkit-style +/-): each tap sends the new total
// quantity rather than a delta. quantity <= 0 removes the line item.
cartRouter.patch('/carts/:id/items/:productId', (req: Request, res: Response) => {
  const { quantity } = req.body as { quantity?: number };
  if (typeof quantity !== 'number') {
    return res.status(400).json({
      error: { code: 'INVALID_INPUT', message: 'quantity (number) is required' },
    });
  }

  const cart = setItemQuantity(req.params.id, req.params.productId, quantity);
  if (!cart) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Cart not found' } });
  }
  const body: ApiResponse<Cart> = { data: cart };
  res.json(body);
});

cartRouter.delete('/carts/:id/items/:productId', (req: Request, res: Response) => {
  const cart = removeItemFromCart(req.params.id, req.params.productId);
  if (!cart) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Cart not found' } });
  }
  const body: ApiResponse<Cart> = { data: cart };
  res.json(body);
});
