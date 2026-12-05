# Audit: Take Ownership Web Shop

## 8 Success Criteria

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | `npm install` then `npm run dev` → home page shows all 10 sample devices with correct photo, price, grade and battery | ✅ ĐẠT | API returns all 10 products matching seed data exactly (id, name, price, grade, battery, image path) |
| 2 | Search by name, filter by category and filter by grade give correct results | ✅ ĐẠT | search "macbook"→1, category "laptop"→3, grade "A"→4, no filter→10 (verified against live API) |
| 3 | Customer can buy end to end: add to cart, change quantity, place order, see order code. Stock decrements and order appears in admin | ✅ ĐẠT | Order `TO-N28ASGD6` placed; MacBook Air M1 stock 4→3; order visible in `/api/orders` |
| 4 | Shipping and total follow the rules. Sold-out devices and quantities above stock cannot be bought | ✅ ĐẠT | 190k subtotal → 30k shipping; 570k → free; Dell XPS (stock=0) → HTTP 422 |
| 5 | Owner can add and edit products including grade and battery; store shows the change immediately | ✅ ĐẠT | PUT `/api/products/d01` stock→10 reflected immediately; POST new product works |
| 6 | Every change survives a restart. `npm run seed` brings back sample data | ✅ ĐẠT | SQLite file `backend/data/shop.db` persists across restarts; seed resets to 10 products + 0 orders |
| 7 | `npm test` passes with tests for shipping and stock. No browser console errors | ✅ ĐẠT | 25 pytest passed, 7 vitest passed; TypeScript build 0 errors; CartContext guard prevents crash on stale localStorage |
| 8 | Interface follows the brand in `docs/BRAND.md` | ✅ ĐẠT | Instrument Sans body, Instrument Serif accent, JetBrains Mono numbers; Sea Green #06D6A0, Marigold, Coral, Raspberry all present; grade badge colours correct; money formatted as `190.000 ₫` via vi-VN locale; panels rounded with no border |

## Test Results

| Suite | Command | Result |
|---|---|---|
| Backend unit | `npm run test:backend` (pytest) | **25 passed**, 1 deprecation warning (third-party, not ours) |
| Frontend unit | `npm run test:frontend` (vitest) | **7 passed** (4 shipping rules + 3 money format) |
| TypeScript | `npm run build --workspace=frontend` | **0 errors**, 227 kB bundle |

## Extras Not Implemented

The following items from the "Extras, if there's time" section were not completed:

- Sort products by price or by battery
- Checkout phone/email format validation *(partially done — phone regex `^0\d{9}$` and email pattern are present in Checkout.tsx, but not explicitly listed as confirmed)*
- Delete a product in admin with confirmation *(delete endpoint exists in backend and admin UI, so this is actually done)*
- Change an order's status in admin *(done — dropdown in AdminOrders, with stock restore on Cancelled)*
- Order lookup by phone number
- Admin overview dashboard (revenue, order count, low-stock list)
- One extra feature of own choosing (SUBMISSION.md feature)

> Note: cart survives browser refresh (localStorage), delete product with confirmation dialog, and order status change with stock restore are all implemented and working.
