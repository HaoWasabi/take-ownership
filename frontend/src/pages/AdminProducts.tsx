import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import type { Grade, Product } from '../api';
import { GradeBadge } from '../components/GradeBadge';
import { Money } from '../components/Money';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type FormData = {
  name: string;
  category: string;
  grade: string;
  battery: string;
  price: string;
  stock: string;
  description: string;
  image: string;
};

const EMPTY_FORM: FormData = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: '',
  price: '',
  stock: '',
  description: '',
  image: '',
};

function productToForm(p: Product): FormData {
  return {
    name: p.name,
    category: p.category,
    grade: p.grade,
    battery: p.battery !== null ? String(p.battery) : '',
    price: String(p.price),
    stock: String(p.stock),
    description: p.description,
    image: p.image ?? '',
  };
}

function validate(form: FormData): Record<string, string> {
  const errs: Record<string, string> = {};
  if (!form.name.trim()) errs.name = 'Name is required';
  const price = Number(form.price);
  if (!form.price || isNaN(price) || price < 0) errs.price = 'Enter a valid price';
  const stock = Number(form.stock);
  if (form.stock === '' || isNaN(stock) || stock < 0 || !Number.isInteger(stock))
    errs.stock = 'Enter a valid stock number';
  const needsBattery = form.category !== 'phu-kien';
  if (needsBattery) {
    const bat = Number(form.battery);
    if (form.battery === '' || isNaN(bat) || bat < 0 || bat > 100)
      errs.battery = 'Battery % required (0–100)';
  }
  return errs;
}

// ---------------------------------------------------------------------------
// Modal
// ---------------------------------------------------------------------------
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) onClose();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="modal-box" role="dialog" aria-modal="true">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close btn btn-ghost" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Product form (inside modal)
// ---------------------------------------------------------------------------
function ProductForm({
  initial,
  editingId,
  onDone,
  onCancel,
}: {
  initial: FormData;
  editingId: string | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<FormData>(initial);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [serverErr, setServerErr] = useState('');

  function set(field: keyof FormData, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    if (errs[field]) setErrs(e => { const n = { ...e }; delete n[field]; return n; });
  }

  const needsBattery = form.category !== 'phu-kien';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length) { setErrs(errors); return; }

    setSaving(true);
    setServerErr('');
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category as Product['category'],
        grade: form.grade as Grade,
        battery: needsBattery ? Number(form.battery) : null,
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description,
        image: form.image.trim() || null,
      };
      if (editingId) {
        await api.products.update(editingId, payload);
      } else {
        await api.products.create(payload);
      }
      onDone();
    } catch (err: unknown) {
      setServerErr(err instanceof Error ? err.message : 'Error saving product');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="form-group">
        <label>Name *</label>
        <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Product name" />
        {errs.name && <span className="form-error">{errs.name}</span>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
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
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
        {needsBattery && (
          <div className="form-group">
            <label>Battery % *</label>
            <input
              type="number" min={0} max={100}
              value={form.battery}
              onChange={e => set('battery', e.target.value)}
              placeholder="0–100"
            />
            {errs.battery && <span className="form-error">{errs.battery}</span>}
          </div>
        )}
        <div className="form-group">
          <label>Price (₫) *</label>
          <input
            type="number" min={0}
            value={form.price}
            onChange={e => set('price', e.target.value)}
            placeholder="e.g. 14900000"
          />
          {errs.price && <span className="form-error">{errs.price}</span>}
        </div>
        <div className="form-group">
          <label>Stock *</label>
          <input
            type="number" min={0}
            value={form.stock}
            onChange={e => set('stock', e.target.value)}
            placeholder="e.g. 5"
          />
          {errs.stock && <span className="form-error">{errs.stock}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
      </div>

      <div className="form-group">
        <label>Image path</label>
        <input
          value={form.image}
          onChange={e => set('image', e.target.value)}
          placeholder="images/macbook-air-m1.jpg"
        />
      </div>

      {serverErr && <p className="form-error">{serverErr}</p>}

      <div className="flex-row" style={{ justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// AdminProducts page
// ---------------------------------------------------------------------------
const CATEGORY_LABEL: Record<string, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Phone',
  'may-tinh-bang': 'Tablet',
  'phu-kien': 'Accessory',
};

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  function refresh() {
    setLoading(true);
    api.products
      .list()
      .then(setProducts)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  function handleDone() {
    closeModal();
    refresh();
  }

  async function handleDelete(p: Product) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.products.delete(p.id);
      refresh();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Error deleting product');
    }
  }

  return (
    <main>
      <div className="container">
        <div className="flex-row" style={{ marginBottom: 24 }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Products</h1>
          <div className="spacer" />
          <button className="btn btn-primary" onClick={openAdd}>+ Add product</button>
        </div>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <p className="text-muted">Loading…</p>
        ) : (
          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 56 }}>Photo</th>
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
                    <td>
                      {p.image ? (
                        <img
                          src={`/${p.image}`}
                          alt={p.name}
                          className="admin-thumb"
                        />
                      ) : (
                        <div className="admin-thumb admin-thumb--empty">📦</div>
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{CATEGORY_LABEL[p.category] ?? p.category}</td>
                    <td><GradeBadge grade={p.grade as Grade} /></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {p.battery !== null ? `${p.battery}%` : '—'}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}><Money value={p.price} /></td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{p.stock}</td>
                    <td>
                      <div className="flex-row" style={{ gap: 8 }}>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: '4px 12px', fontSize: '0.82rem' }}
                          onClick={() => openEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          style={{ padding: '4px 12px', fontSize: '0.82rem' }}
                          onClick={() => handleDelete(p)}
                        >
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

      {modalOpen && (
        <Modal
          title={editing ? 'Edit product' : 'Add product'}
          onClose={closeModal}
        >
          <ProductForm
            initial={editing ? productToForm(editing) : EMPTY_FORM}
            editingId={editing?.id ?? null}
            onDone={handleDone}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </main>
  );
}
