import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Product } from './api';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  /** Add qty units of product to the cart. Quantity is capped at product.stock. */
  addItem: (product: Product, qty: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'take-ownership-cart';
// Old key from a previous session — clear it on startup so it never re-hydrates
const LEGACY_STORAGE_KEY = 'to_cart';

function isValidItem(x: unknown): x is CartItem {
  if (!x || typeof x !== 'object') return false;
  const item = x as Record<string, unknown>;
  if (typeof item['quantity'] !== 'number' || item['quantity'] < 1) return false;
  const p = item['product'];
  if (!p || typeof p !== 'object') return false;
  const product = p as Record<string, unknown>;
  return (
    typeof product['id'] === 'string' &&
    typeof product['name'] === 'string' &&
    typeof product['price'] === 'number' &&
    typeof product['stock'] === 'number'
  );
}

function loadCart(): CartItem[] {
  // Clear any stale data stored under the old key
  try { localStorage.removeItem(LEGACY_STORAGE_KEY); } catch { /* ignore */ }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Filter out any item that doesn't have a valid product shape
    return parsed.filter(isValidItem);
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch { /* quota exceeded — ignore */ }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const addItem = useCallback((product: Product, qty: number) => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.product.id === product.id);
      if (idx >= 0) {
        const newQty = Math.min(prev[idx].quantity + qty, product.stock);
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: newQty };
        return updated;
      }
      const cappedQty = Math.min(qty, product.stock);
      return [...prev, { product, quantity: cappedQty }];
    });
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setItems(prev => prev.filter(i => i.product.id !== productId));
    } else {
      setItems(prev =>
        prev.map(i =>
          i.product.id === productId
            ? { ...i, quantity: Math.min(qty, i.product.stock) }
            : i
        )
      );
    }
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clearCart, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
