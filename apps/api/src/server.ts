// apps/api/src/server.ts
import express from 'express';
import cors from 'cors';
import { catalogueRouter } from './routes/catalogue';
import { cartRouter } from './routes/cart';
import { checkoutRouter } from './routes/checkout';
import { ordersRouter } from './routes/orders';

export function createServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/api/v1', catalogueRouter);
  app.use('/api/v1', cartRouter);
  app.use('/api/v1', checkoutRouter);
  app.use('/api/v1', ordersRouter);

  return app;
}

if (require.main === module) {
  const port = process.env.PORT ? Number(process.env.PORT) : 4000;
  const app = createServer();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`ShopNow API listening on http://localhost:${port}`);
  });
}
