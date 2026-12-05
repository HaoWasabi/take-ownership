# Requirements: Take Ownership Web Shop

## Goal

A local web shop for selling refurbished laptops, phones and tablets. Two surfaces: a **store** for customers and **admin** for the owner.

## Users

- Customers: browse, search, filter, buy.
- Owner: manage products, view orders.

## Store

| Page | Key behaviour |
|---|---|
| Home | Product grid — photo, name, price, grade badge, battery %. Search by name, filter by category and grade. Sold-out label. |
| Product | Detail view — description, battery bar, stock, quantity picker, Add to cart. |
| Cart | Live item count in header. Change qty, remove lines, see subtotal + shipping + total. |
| Checkout | Name, phone, email, address (all required). No payment. Confirmation page with order code and total. |

## Admin

| Page | Key behaviour |
|---|---|
| Products | Table with grade and battery. Add and edit products. |
| Orders | Table newest-first: order code, customer, total, status. |

## Data model

**Product**: id, name, category (laptop / phone / tablet / accessory), grade (A/B/C/Parts), battery (int 0–100, null for accessories), price (VND), stock, description, image path.

**Order**: order code, customer (name, phone, email, address), lines (product_id, qty, unit_price), shipping fee, total, status (New → Shipping → Completed | Cancelled), created_at.

## Rules

- Shipping: free ≥ 500 000 ₫ subtotal, else 30 000 ₫.
- Stock: placing an order decrements stock. Zero stock and over-stock are rejected.
- Grade badge colours: A = Sea Green, B = Marigold, C = Coral, Parts = Raspberry.
- Money format: `190.000 ₫` (vi-VN locale).

## Constraints

- Stack: Node 22 + Vite + React + TypeScript (frontend), Python 3.12 + FastAPI + SQLAlchemy Core + SQLite (backend).
- Runs with `npm run dev`. Fonts may load from Google Fonts; nothing else needs internet.
- `npm run seed` resets data. `npm test` runs all tests.

## Out of scope

Sign-in, online payment, image upload, dark mode, mobile layout, deployment.
