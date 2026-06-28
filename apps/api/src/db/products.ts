// apps/api/src/db/products.ts
// Pre-SDD data layer: a flat in-memory array standing in for the
// PostgreSQL `products` table. No tsvector/search index, no facet
// aggregation — those are introduced by the Product Search & Filtering spec.
//
// Image strategy: imageUrl uses stable Unsplash direct photo URLs
// (specific photo IDs, not random searches) so each product always
// shows the same real photograph. fallbackProductId points to a *different*
// real product to show if the image 404s, per the
// "change product if picture not found" requirement — each product's
// fallback points to the next one in a ring, so there's always something
// valid to land on.

import { Product } from '@shopnow/types';

export const products: Product[] = [
  {
    id: 'p1',
    name: 'Nike Air Max 270',
    description: 'Iconic Air Max unit in the heel delivers all-day comfort.',
    category: 'footwear',
    priceCents: 14999,
    rating: 4.6,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p2',
    inStock: true,
    createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: 'p2',
    name: 'Leather Oxford Shoes',
    description: 'Classic hand-stitched leather Oxfords for formal wear.',
    category: 'footwear',
    priceCents: 18999,
    rating: 4.3,
    imageUrl: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p3',
    inStock: true,
    createdAt: '2025-02-02T00:00:00Z',
  },
  {
    id: 'p3',
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated 32oz bottle — cold 24h, hot 12h. BPA-free.',
    category: 'outdoor',
    priceCents: 2999,
    rating: 4.8,
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p4',
    inStock: true,
    createdAt: '2025-03-15T00:00:00Z',
  },
  {
    id: 'p4',
    name: 'Camping Backpack 50L',
    description: 'Ultralight 50-litre pack with rain cover for multi-day hikes.',
    category: 'outdoor',
    priceCents: 12999,
    rating: 4.5,
    imageUrl: 'https://images.unsplash.com/photo-1622260614153-03223fb72052?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p5',
    inStock: true,
    createdAt: '2025-04-20T00:00:00Z',
  },
  {
    id: 'p5',
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise cancellation with 30-hour battery life.',
    category: 'electronics',
    priceCents: 34999,
    rating: 4.9,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p6',
    inStock: true,
    createdAt: '2025-05-05T00:00:00Z',
  },
  {
    id: 'p6',
    name: 'MacBook Pro 14"',
    description: 'Apple M3 chip, Liquid Retina XDR display, all-day battery.',
    category: 'electronics',
    priceCents: 199900,
    rating: 4.9,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p7',
    inStock: true,
    createdAt: '2025-05-10T00:00:00Z',
  },
  {
    id: 'p7',
    name: 'Mechanical Keyboard TKL',
    description: 'Tenkeyless mechanical keyboard with tactile brown switches.',
    category: 'electronics',
    priceCents: 8999,
    rating: 4.4,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p8',
    inStock: true,
    createdAt: '2025-05-20T00:00:00Z',
  },
  {
    id: 'p8',
    name: 'Ceramic Pour-Over Coffee Set',
    description: 'Handcrafted ceramic dripper and carafe for specialty coffee.',
    category: 'kitchen',
    priceCents: 5499,
    rating: 4.7,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop&auto=format',
    fallbackProductId: 'p1',
    inStock: false,
    createdAt: '2025-06-01T00:00:00Z',
  },
];

export function findAllProducts(): Product[] {
  return products;
}

export function findProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
