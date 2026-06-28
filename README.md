# ShopNow — Pre-SDD Baseline

This is the **"before"** snapshot of ShopNow referenced in the Spec-Driven
Development case study: a working e-commerce app with catalogue browsing,
cart, and checkout — but **no search, filtering, or sorting**. It exists so
you can layer Spec-Driven Development (GitHub Spec Kit) on top of it and
watch the diff.

## Stack

- **apps/api** — Node.js + Express + TypeScript. In-memory data layer
  standing in for PostgreSQL (no `search_vector`, no facet queries — that's
  the gap the spec closes).
- **apps/web** — React + TypeScript + Vite. Catalogue grid with basic
  offset pagination ("Load more"). No search box, filter panel, or sort
  dropdown yet.
- **packages/types** — Shared TypeScript types (`Product`, `Cart`, `Order`)
  used by both apps.

This intentionally matches the `structure.md` memory-bank file from the
case study (mono-repo, `/apps/web`, `/apps/api`, `/packages/types`, REST +
JSON:API-style envelopes) so the later spec's API contract slots in
without restructuring the repo.

## Running it

```bash
npm install

# Build the shared types package first (other packages depend on its dist/)
npm run build --workspace=@shopnow/types

# Terminal 1
npm run dev:api      # http://localhost:4000

# Terminal 2
npm run dev:web       # http://localhost:5173
```

## Verifying the API manually

```bash
curl http://localhost:4000/health
curl http://localhost:4000/api/v1/products
curl -X POST http://localhost:4000/api/v1/carts
```

## Notes on this revision

### Round 2 fixes

- **Images now match the product, with real fallback-to-different-product
  behavior.** Seed data switched from random `picsum.photos` seeds to
  keyword-matched placeholder photography (`loremflickr.com/.../<tags>`),
  so a sneaker actually shows shoe-like imagery, headphones show
  electronics-like imagery, etc. Each product also carries a
  `fallbackProductId` (forming a ring: p1→p2→p3→p4→p5→p1). If a product's
  own image fails to load, `ProductCard` swaps to displaying the fallback
  product's image/name/price instead of a generic broken-image box, with
  a small "Showing similar item" note. If the whole fallback chain fails,
  it lands on a labeled `placehold.co` box as a last resort.

- **Add to cart now updates an in-card quantity stepper (Blinkit-style).**
  Tapping "Add to cart" replaces the button with a `[− qty +]` stepper on
  that same card. The stepper calls `PATCH /carts/:id/items/:productId`
  with an exact quantity (not a delta), so the product card and the cart
  drawer always agree on the same number. Decrementing to 0 removes the
  item and the card reverts to showing "Add to cart".

- **Checkout button no longer gets hidden.** Root cause: the cart drawer
  was `display:flex; flex-direction:column; overflow-y:auto` with the
  item list as a flex child that had `flex-grow` but no `min-height: 0`.
  Flex children refuse to shrink below their content size by default, so
  a long item list pushed the footer (and its checkout button) outside
  the visible area, and the *outer* scroll never exposed it. Fixed by
  giving the list its own `flex: 1 1 auto; min-height: 0; overflow-y:
  auto` and pulling the header/footer out to `flex-shrink: 0` — the
  footer with the checkout button is now always pinned and visible
  regardless of item count or viewport height.

- **Full checkout → order → payment → success flow**, modeled as a small
  view state machine in `CatalogPage.tsx`:
  `catalog → cart → order → payment → success → catalog`.
  - "Proceed to checkout" in the cart drawer calls `POST /checkout`,
    which creates an order in a new `awaiting_payment` status (was
    `pending`), and opens the **order summary** screen.
  - Order summary → **payment** screen (`PaymentModal`): a clearly-labeled
    fake card form with a simulated processing delay; no real payment
    gateway is involved.
  - On "Pay now" success → `POST /orders/:id/pay` marks the order `paid`
    **and only then** clears the cart server-side → a success screen
    appears → "Back to catalogue" returns to the catalog with an empty
    cart.
  - **Going back is non-destructive at every step.** Backing out of the
    cart drawer, the order summary, or the payment screen does not call
    `/pay`, does not clear the cart, and does not cancel the order — the
    cart retains its exact current state if the user returns to shopping.
    Only a completed payment empties it.

New API endpoints backing this: `PATCH /carts/:id/items/:productId`
(exact quantity), `GET /orders/:id`, `POST /orders/:id/pay`.

### Round 1 fixes (carried over)

- Product images previously pointed at a dead `example.com` domain —
  replaced with real working image URLs (see above for the latest
  iteration of this).
- The cart indicator was a non-interactive `<div>` — it's now a real
  `<button>` that opens the cart drawer.
- Pinned `typescript` to an exact `5.5.4` across all `package.json`s,
  since a caret range had let npm silently pull TypeScript 6.0 mid-session
  and broken the build on a now-hard-error deprecation.


## What's deliberately missing (by design)

- No `?q=`, `?categories=`, `?min_price=`, `?sort=` on `/products`
- No facet counts, no price slider, no rating filter
- No Redis cache, no `tsvector` search index
- No URL deep-linking for filter/sort state

These all show up once the Product Search & Filtering spec
(`requirements.md` / `design.md` / `tasks.md`) is implemented via
Claude Code.
