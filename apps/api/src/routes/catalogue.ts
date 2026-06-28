// apps/api/src/routes/catalogue.ts
// Pre-SDD catalogue route: returns the full product list, paginated
// in the crudest way possible (offset/limit). No keyword search, no
// category/price/rating filters, no sort options. This is the gap
// that the Product Search & Filtering spec will close.

import { Router, Request, Response } from 'express';
import { ApiResponse } from '@shopnow/types';
import { Product } from '@shopnow/types';
import { findAllProducts, findProductById } from '../db/products';

export const catalogueRouter = Router();

catalogueRouter.get('/products', (req: Request, res: Response) => {
  const limit = Math.min(Number(req.query.limit ?? 24), 96);
  const offset = Number(req.query.offset ?? 0);

  const all = findAllProducts();
  const page = all.slice(offset, offset + limit);

  const body: ApiResponse<Product[]> = {
    data: page,
    meta: { total: all.length, limit, offset },
  };
  res.json(body);
});

catalogueRouter.get('/products/:id', (req: Request, res: Response) => {
  const product = findProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Product not found' } });
  }
  const body: ApiResponse<Product> = { data: product };
  res.json(body);
});
