// apps/web/src/components/OrderSummary.tsx
// Shown after checkout creates an order (status: awaiting_payment) and
// before payment. Lets the user review the order, go to payment, or go
// back — going back does NOT cancel the order or touch the cart, so the
// cart's current state is preserved per the "if user decides to go back"
// requirement.

import { useEffect, useState } from 'react';
import { Order, Product } from '@shopnow/types';
import { fetchProduct } from '../api/client';

interface OrderSummaryProps {
  order: Order;
  items: { productId: string; quantity: number }[];
  onBack: () => void;
  onProceedToPayment: () => void;
}

export function OrderSummary({ order, items, onBack, onProceedToPayment }: OrderSummaryProps) {
  const [productDetails, setProductDetails] = useState<Record<string, Product>>({});

  useEffect(() => {
    items.forEach((item) => {
      if (!productDetails[item.productId]) {
        fetchProduct(item.productId)
          .then((res) => setProductDetails((prev) => ({ ...prev, [item.productId]: res.data })))
          .catch(() => {});
      }
    });
  }, [items, productDetails]);

  return (
    <div className="order-summary__backdrop">
      <div className="order-summary">
        <h2>Order Summary</h2>
        <p className="order-summary__order-id">Order #{order.id.slice(0, 8)}</p>

        <ul className="order-summary__list">
          {items.map((item) => {
            const product = productDetails[item.productId];
            return (
              <li key={item.productId} className="order-summary__item">
                <span>{product ? product.name : 'Loading…'}</span>
                <span>
                  ×{item.quantity}
                  {product && <> — ${((product.priceCents * item.quantity) / 100).toFixed(2)}</>}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="order-summary__total">Total: ${(order.totalCents / 100).toFixed(2)}</div>

        <div className="order-summary__actions">
          <button type="button" className="order-summary__back" onClick={onBack}>
            Back to cart
          </button>
          <button type="button" className="order-summary__pay" onClick={onProceedToPayment}>
            Proceed to payment
          </button>
        </div>
      </div>
    </div>
  );
}
