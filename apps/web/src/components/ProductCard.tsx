// apps/web/src/components/ProductCard.tsx
import { useState } from 'react';
import { Product } from '@shopnow/types';

interface ProductCardProps {
  product: Product;
  /** Used to resolve fallbackProductId to an actual product to display. */
  allProducts: Product[];
  quantity: number;
  onAdd: (productId: string) => void;
  onSetQuantity: (productId: string, quantity: number) => void;
}

export function ProductCard({ product, allProducts, quantity, onAdd, onSetQuantity }: ProductCardProps) {
  // If this product's own image fails, and it has a fallbackProductId,
  // swap to displaying that *other* product's image/name instead of a
  // generic broken-image placeholder. Falls through a short chain in case
  // the fallback's image also fails, then gives up and shows a labeled box.
  const [attempt, setAttempt] = useState(0);

  const chain: Product[] = [product];
  let cursor = product;
  for (let i = 0; i < 3; i++) {
    const next = cursor.fallbackProductId && allProducts.find((p) => p.id === cursor.fallbackProductId);
    if (!next || chain.some((p) => p.id === next.id)) break;
    chain.push(next);
    cursor = next;
  }

  const display = chain[Math.min(attempt, chain.length - 1)];
  const exhausted = attempt >= chain.length - 1 && attempt > 0;
  const finalFallbackImage = `https://placehold.co/400x400?text=${encodeURIComponent(display.name)}`;

  const priceLabel = `$${(display.priceCents / 100).toFixed(2)}`;

  return (
    <div className="product-card">
      <img
        src={exhausted ? finalFallbackImage : display.imageUrl}
        alt={display.name}
        className="product-card__image"
        loading="lazy"
        onError={() => {
          if (attempt < chain.length - 1) {
            setAttempt((a) => a + 1);
          }
        }}
      />
      {display.id !== product.id && (
        <p className="product-card__substitute-note">Showing similar item — image unavailable</p>
      )}
      <h3 className="product-card__name">{display.name}</h3>
      <p className="product-card__description">{display.description}</p>
      <div className="product-card__meta">
        <span className="product-card__price">{priceLabel}</span>
        <span className="product-card__rating">⭐ {display.rating.toFixed(1)}</span>
      </div>

      {!product.inStock ? (
        <button type="button" className="product-card__add-button" disabled>
          Out of stock
        </button>
      ) : quantity === 0 ? (
        <button type="button" className="product-card__add-button" onClick={() => onAdd(product.id)}>
          Add to cart
        </button>
      ) : (
        <div className="product-card__stepper">
          <button
            type="button"
            className="product-card__stepper-button"
            aria-label={`Decrease quantity of ${product.name}`}
            onClick={() => onSetQuantity(product.id, quantity - 1)}
          >
            −
          </button>
          <span className="product-card__stepper-count">{quantity}</span>
          <button
            type="button"
            className="product-card__stepper-button"
            aria-label={`Increase quantity of ${product.name}`}
            onClick={() => onSetQuantity(product.id, quantity + 1)}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
