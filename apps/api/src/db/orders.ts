// apps/api/src/db/orders.ts
import { Order } from '@shopnow/types';
import { randomUUID } from 'crypto';

const orders = new Map<string, Order>();

export function createOrder(cartId: string, totalCents: number): Order {
  const order: Order = {
    id: randomUUID(),
    cartId,
    totalCents,
    status: 'awaiting_payment',
    createdAt: new Date().toISOString(),
  };
  orders.set(order.id, order);
  return order;
}

export function getOrder(id: string): Order | undefined {
  return orders.get(id);
}

export function markOrderPaid(id: string): Order | undefined {
  const order = orders.get(id);
  if (!order) return undefined;
  order.status = 'paid';
  return order;
}
