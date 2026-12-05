import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Grade, Product } from '../api';
import { GradeBadge } from '../components/GradeBadge';
import { Money } from '../components/Money';

type Mode = 'list' | 'add' | 'edit';

const EMPTY: Omit<Product, 'id'> = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: null,
  price: 0,
  stock: 0,
  description: '',
  image: null,
};

function ProductForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Partial<Product>;
  onSave: (data: Omit<Product, 'id'> & { id?: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set(field: string, value: unknown) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({ ...(initial.id ? { id: initial.id } : {}), ...form });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error saving product');
    } finally {
      setSaving(false);
    }
  }

  const needsBattery = form.category !== 'phu-kien';

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 540 }}>
      <div className="form-group">
        <label>Name</label>
        <input value={form.name} onChange={e => set('name', e.target.value)} required />
      </div>
      <div className="form-group">
        <label>Category</label>
        <select value={form.category} onChange={e => set('category', e.target.value)}>
          <option value="laptop">Laptop</option>
          <option value="dien-thoai">Phone</option>
          <option value="may-tinh-bang">Tablet</option>
          <option value="phu-kien">Accessory</option>
        </select>
      </div>
      <div className="form-group">
        <label>Grade</label>
        <select value={form.grade} onChange={e => set('grade', e.target.value)}>
          <option value="A">A — Like new</option>
          <option value="B">B — Light wear</option>
          <option value="C">C — Visible wear</option>
          <option value="Parts">Parts</option>
        </select>
      </div>
      {needsBattery && (
        <div className="form-group">
          <label>Battery %</label>
          <input
            type="number" min={0} max={100}
            value={form.battery ?? ''}
            onChange={e => set('battery', e.target.value === '' ? null : Number(e.target.value))}
          />
        </div>
      )}
      <div className="form-group">
        <label>Price (VND)</label>
        <input type="number" min={0} value={form.price} onChange={e => set('price', Number(e.target.value))} required />
      </div>
      <div className="form-group">
        <label>Stock</label>
        <input type="number" min={0} value={form.stock} onChange={e => set('stock', Number(e.target.value))} required />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Image path (e.g. images/macbook-air-m1.jpg)</label>
        <input value={form.image ?? ''} onChange={e => set('image', e.target.value || null)} placeholder="images/..." />
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="flex-row">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [mode, setMode] = useState<Mode>('list');
  const [editing, setEditing] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function refresh() {
    setLoading(true);
    api.products.list().then(setProducts).catch(e => setError(e.message)).finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  async function handleSave(data: Omit<Product, 'id'> & { id?: string }) {
    if (editing) {
      await api.products.update(editing.id, data);
    } else {
      await api.products.create(data);
    }
    setMode('list');
    setEditing(null);
    refresh();
  }

  async function handleDelete(p: Product) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    await api.products.delete(p.id);
    refresh();
  }

  if (mode === 'add' || mode === 'edit') {
    return (
      <main>
        <div className="container">
          <h1 className="page-title">{mode === 'add' ? 'Add product' : 'Edit product'}</h1>
          <ProductForm
            initial={editing ?? {}}
            onSave={handleSave}
            onCancel={() => { setMode('list'); setEditing(null); }}
          />
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="container">
        <div className="flex-row" style={{ marginBottom: 24 }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Products</h1>
          <div className="spacer" />
          <button className="btn btn-primary" onClick={() => { setEditing(null); setMode('add'); }}>
            Add product
          </button>
        </div>
        {error && <p className="form-error">{error}</p>}
        {loading ? (
          <p className="text-muted">Loading...</p>
        ) : (
          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Grade</th>
                  <th>Battery</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ textTransform: 'capitalize' }}>{p.category}</td>
                    <td><GradeBadge grade={p.grade as Grade} /></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}><Money value={p.price} /></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{p.stock}</td>
                    <td>
                      <div className="flex-row" style={{ gap: 8 }}>
                        <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: '0.82rem' }}
                          onClick={() => { setEditing(p); setMode('edit'); }}>
                          Edit
                        </button>
                        <button className="btn btn-danger" style={{ padding: '4px 12px', fontSize: '0.82rem' }}
                          onClick={() => handleDelete(p)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
