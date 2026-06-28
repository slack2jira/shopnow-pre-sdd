// apps/web/src/components/CartDrawer.tsx
// Slide-over cart panel. Shows line items with a quantity stepper
// (kept in sync with the same setQuantity used on the product card),
// a running total, and a "Proceed to checkout" action that hands off
// to the parent's view state (catalog -> cart -> order -> payment)
// rather than calling the checkout API directly from here.

import { useEffect, useState } from 'react';
import { Product } from '@shopnow/types';
import { fetchProduct } from '../api/client';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: { productId: string; quantity: number }[];
  onSetQuantity: (productId: string, quantity: number) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({ isOpen, onClose, items, onSetQuantity, onProceedToCheckout }: CartDrawerProps) {
  const [productDetails, setProductDetails] = useState<Record<string, Product>>({});

  useEffect(() => {
    items.forEach((item) => {
      if (!productDetails[item.productId]) {
        fetchProduct(item.productId)
          .then((res) => setProductDetails((prev) => ({ ...prev, [item.productId]: res.data })))
          .catch(() => {
            /* product may have been removed from catalogue; ignore */
          });
      }
    });
  }, [items, productDetails]);

  if (!isOpen) return null;

  const totalCents = items.reduce((sum, item) => {
    const product = productDetails[item.productId];
    return sum + (product ? product.priceCents * item.quantity : 0);
  }, 0);

  return (
    <div className="cart-drawer__backdrop" onClick={onClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer__header">
          <h2>Your Cart</h2>
          <button type="button" className="cart-drawer__close" onClick={onClose} aria-label="Close cart">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <p className="cart-drawer__empty">Your cart is empty.</p>
        ) : (
          <>
            <ul className="cart-drawer__list">
              {items.map((item) => {
                const product = productDetails[item.productId];
                return (
                  <li key={item.productId} className="cart-drawer__item">
                    {product ? (
                      <>
                        <img src={product.imageUrl} alt={product.name} className="cart-drawer__item-image" />
                        <div className="cart-drawer__item-info">
                          <span className="cart-drawer__item-name">{product.name}</span>
                          <span className="cart-drawer__item-meta">
                            ${(product.priceCents / 100).toFixed(2)} each
                          </span>
                        </div>
                      </>
                    ) : (
                      <span className="cart-drawer__item-info">Loading…</span>
                    )}
                    <div className="cart-drawer__item-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product?.name ?? 'item'}`}
                        onClick={() => onSetQuantity(item.productId, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${product?.name ?? 'item'}`}
                        onClick={() => onSetQuantity(item.productId, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Footer is a flex item that never shrinks, sitting outside the
                scrollable list, so it stays visible regardless of viewport
                height or how many items are in the cart. */}
            <div className="cart-drawer__footer">
              <div className="cart-drawer__total">Total: ${(totalCents / 100).toFixed(2)}</div>
              <button type="button" className="cart-drawer__checkout" onClick={onProceedToCheckout}>
                Proceed to checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
