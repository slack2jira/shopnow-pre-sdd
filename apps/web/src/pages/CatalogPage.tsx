// apps/web/src/pages/CatalogPage.tsx
// Pre-SDD catalogue page (no search/filter/sort yet) plus the full
// cart -> checkout -> order -> payment flow.
//
// View state machine:
//   catalog -> cart -> order -> payment -> success -> catalog
// Going back from "cart", "order", or "payment" returns to the previous
// screen WITHOUT touching the cart or order — nothing is cleared until
// payment actually succeeds. Only the payment success path clears the
// cart and returns to the catalogue.

import { useEffect, useState } from 'react';
import { Product, Order } from '@shopnow/types';
import { fetchProducts, checkout } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import { CartDrawer } from '../components/CartDrawer';
import { OrderSummary } from '../components/OrderSummary';
import { PaymentModal } from '../components/PaymentModal';
import { PaymentSuccess } from '../components/PaymentSuccess';
import { useCart } from '../hooks/useCart';
import { payOrder } from '../api/client';

const PAGE_SIZE = 24;

type View = 'catalog' | 'cart' | 'order' | 'payment' | 'success';

export function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<View>('catalog');
  const [order, setOrder] = useState<Order | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const { cartId, cart, itemCount, add, setQuantity, getQuantity, setCart } = useCart();

  useEffect(() => {
    setLoading(true);
    fetchProducts(PAGE_SIZE, offset)
      .then((res) => {
        setProducts((prev) => (offset === 0 ? res.data : [...prev, ...res.data]));
        setTotal(Number(res.meta?.total ?? 0));
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [offset]);

  const hasMore = products.length < total;

  const handleProceedToCheckout = async () => {
    if (!cartId) return;
    setCheckoutError(null);
    try {
      const res = await checkout(cartId);
      setOrder(res.data);
      setView('order');
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout failed');
    }
  };

  const handlePaymentSuccess = async () => {
    if (!order) return;
    await payOrder(order.id);
    // Cart only empties now, because payment actually succeeded.
    setCart((prev) => (prev ? { ...prev, items: [] } : prev));
    setView('success');
  };

  const handleBackToCatalogue = () => {
    setOrder(null);
    setView('catalog');
  };

  return (
    <div className="catalog-page">
      <header className="catalog-page__header">
        <h1>ShopNow Catalogue</h1>
        <button
          type="button"
          className="catalog-page__cart-button"
          onClick={() => setView('cart')}
          aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`}
        >
          🛒 Cart
          <span className="catalog-page__cart-badge">{itemCount}</span>
        </button>
      </header>

      {error && <p className="catalog-page__error">{error}</p>}
      {checkoutError && <p className="catalog-page__error">{checkoutError}</p>}

      <div className="catalog-page__grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            allProducts={products}
            quantity={getQuantity(product.id)}
            onAdd={add}
            onSetQuantity={setQuantity}
          />
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          className="catalog-page__load-more"
          disabled={loading}
          onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
        >
          {loading ? 'Loading…' : 'Load more'}
        </button>
      )}

      {view === 'cart' && (
        <CartDrawer
          isOpen
          onClose={() => setView('catalog')}
          items={cart?.items ?? []}
          onSetQuantity={setQuantity}
          onProceedToCheckout={handleProceedToCheckout}
        />
      )}

      {view === 'order' && order && (
        <OrderSummary
          order={order}
          items={cart?.items ?? []}
          onBack={() => setView('cart')}
          onProceedToPayment={() => setView('payment')}
        />
      )}

      {view === 'payment' && order && (
        <PaymentModal
          totalCents={order.totalCents}
          onBack={() => setView('order')}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {view === 'success' && <PaymentSuccess onDone={handleBackToCatalogue} />}
    </div>
  );
}
