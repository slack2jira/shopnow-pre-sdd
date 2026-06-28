// apps/api/src/routes/orders.ts
// Order lookup and fake-payment confirmation. Checkout creates an order in
// 'awaiting_payment' status; this router lets the client fetch that order
// (for the order summary screen) and then "pay" it (the fake payment
// popup), which marks it 'paid' and empties the originating cart.

import { Router, Request, Response } from 'express';
import { ApiResponse, Order } from '@shopnow/types';
import { getOrder, markOrderPaid } from '../db/orders';
import { clearCart } from '../db/carts';

export const ordersRouter = Router();

ordersRouter.get('/orders/:id', (req: Request, res: Response) => {
  const order = getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Order not found' } });
  }
  const body: ApiResponse<Order> = { data: order };
  res.json(body);
});

ordersRouter.post('/orders/:id/pay', (req: Request, res: Response) => {
  const order = getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Order not found' } });
  }
  if (order.status === 'paid') {
    return res.status(400).json({ error: { code: 'ALREADY_PAID', message: 'Order already paid' } });
  }

  const paid = markOrderPaid(order.id);
  // Cart is only emptied once payment actually succeeds, so that backing
  // out of checkout/order/payment screens earlier leaves the cart intact.
  clearCart(order.cartId);

  const body: ApiResponse<Order> = { data: paid as Order };
  res.json(body);
});
