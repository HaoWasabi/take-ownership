const BASE = '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const resp = await fetch(`${BASE}${path}`, options);
  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const json = await resp.json() as { detail?: unknown };
      if (json.detail) {
        detail = typeof json.detail === 'string' ? json.detail : JSON.stringify(json.detail);
      }
    } catch {
      // keep default detail
    }
    throw new Error(detail);
  }
  if (resp.status === 204) return undefined as T;
  return resp.json() as Promise<T>;
}

/** Returns a URL for a product image path (e.g. "images/macbook-air-m1.jpg"). */
export function imageUrl(path: string | null): string | null {
  if (!path) return null;
  return '/' + path;
}

export type Category = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien';
export type Grade = 'A' | 'B' | 'C' | 'Parts';

export interface Product {
  id: string;
  name: string;
  category: Category;
  grade: Grade;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
}

export interface OrderLine {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled';
  created_at: string;
  lines: OrderLine[];
}

export interface PlaceOrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  lines: { product_id: string; quantity: number }[];
}

export interface PlaceOrderResult {
  order_code: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
}

export const api = {
  products: {
    list: (params?: { category?: string; grade?: string; q?: string }) => {
      const qs = new URLSearchParams();
      if (params?.category) qs.set('category', params.category);
      if (params?.grade) qs.set('grade', params.grade);
      if (params?.q) qs.set('q', params.q);
      const query = qs.toString() ? `?${qs.toString()}` : '';
      return request<Product[]>(`/api/products${query}`);
    },
    get: (id: string) => request<Product>(`/api/products/${id}`),
    create: (body: Omit<Product, 'id'> & { id?: string }) =>
      request<Product>('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    update: (id: string, body: Omit<Product, 'id'>) =>
      request<Product>(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    delete: (id: string) =>
      request<void>(`/api/products/${id}`, { method: 'DELETE' }),
  },
  orders: {
    list: () => request<Order[]>('/api/orders'),
    get: (id: number) => request<Order>(`/api/orders/${id}`),
    place: (payload: PlaceOrderPayload) =>
      request<PlaceOrderResult>('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    updateStatus: (id: number, status: string) =>
      request<{ id: number; status: string }>(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }),
  },
};
