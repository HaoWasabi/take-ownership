# Submission: Take Ownership Web Shop

## Running the app

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

The backend starts on **http://localhost:8000**. Both are started together by `npm run dev`.

## Running tests

```bash
npm run test:backend    # 25 pytest tests
npm run test:frontend   # 7 vitest tests
npm run test:e2e        # Playwright end-to-end (needs Chrome installed)
npm test                # all three in sequence
```

Before running e2e tests for the first time, or after the stock has changed from previous test runs:

```bash
npm run seed
```

## Resetting data

```bash
npm run seed
```

Drops all tables, recreates them, and loads the 10 products from `seed/seed-products.json`. All orders are removed.

## Extra installation steps

None. `npm install` runs `uv sync` automatically via the `postinstall` script, which installs all Python dependencies into `.venv/`. No separate `pip install` or `uvx install` is needed.

Google Chrome must be installed for the Playwright e2e tests (`channel: 'chrome'`). No `npx playwright install` is required.

## Extras implemented

| Extra | Status |
|---|---|
| Cart survives browser refresh | ✅ Done — `localStorage` key `take-ownership-cart` |
| Delete a product in admin (with confirmation) | ✅ Done — confirm dialog before DELETE request |
| Change order status in admin | ✅ Done — dropdown in Orders table |
| Cancelling an order restores stock | ✅ Done — backend `PATCH /api/orders/{id}/status` restores stock on Cancelled |
| Phone and email validation at checkout | ✅ Done — phone `^0\d{9}$`, email pattern in react-hook-form |

## Extras not implemented

- Sort by price or battery
- Order lookup by phone number
- Admin overview (revenue, order count, low-stock dashboard)

## Architecture notes

- **Backend**: FastAPI + SQLAlchemy Core (no raw SQL) + SQLite at `backend/data/shop.db`
- **Frontend**: Vite + React + TypeScript, proxied to backend via Vite dev server
- **Tests**: pytest (backend unit), vitest (frontend unit), Playwright (e2e)
- All four npm scripts work on Mac, Linux and Windows via npm workspaces
