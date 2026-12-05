# Execution Plan

## Phases

### 1 — Scaffold (this step)
- Root `package.json` with workspaces, 4 npm scripts, `postinstall: uv sync`.
- `pyproject.toml` with pinned dependencies.
- `frontend/` bootstrapped with Vite + React + TypeScript; add `react-router-dom`, `react-hook-form`.
- `backend/app/` skeleton with `main.py`, `db.py`, `rules.py`, `routes.py`.
- `e2e/` with Playwright config.

### 2 — Backend
- `db.py`: SQLAlchemy Core, `products` + `orders` + `order_lines` tables, auto-seed from `seed/seed-products.json`.
- `rules.py`: `calculate_shipping`, `validate_stock`.
- `routes.py`: products CRUD + orders CRUD routers.
- `main.py`: lifespan `init_db`, CORS, static mount, routers.

### 3 — Backend tests
- `conftest.py`: set `DATABASE_URL` env before any import, `reset_db` fixture.
- `test_rules.py`: shipping and stock edge cases.
- `test_api.py`: list, filter, search, place order, stock decrement, rejection cases.

### 4 — Frontend
- `api.ts`, `CartContext.tsx` (localStorage), `global.css` (brand).
- Pages: Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders.
- Components: Header, GradeBadge, BatteryBar, Money.
- Vite proxy to backend `:8000`.

### 5 — e2e
- `e2e/order.spec.ts`: add to cart → checkout → confirm order code shown.
- `playwright.config.ts`: channel chrome, two webServers, reuseExistingServer true.

### 6 — seed.py
- CLI script: truncate tables, reload from `seed/seed-products.json`.

## Success checklist

- [ ] `npm install` completes without error.
- [ ] `npm run dev` starts both servers; home page shows 10 products.
- [ ] Search, filter, grade badge, battery bar all work.
- [ ] Full order flow: add → cart → checkout → confirmation.
- [ ] Stock decrements; over-stock and zero-stock orders rejected.
- [ ] Admin: add/edit product, view orders.
- [ ] `npm run seed` resets data.
- [ ] `npm test` passes (unit + e2e).
