import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Category, Grade, Product } from '../api';
import { BatteryBar } from '../components/BatteryBar';
import { GradeBadge } from '../components/GradeBadge';
import { Money } from '../components/Money';

const CATEGORIES: { value: string; label: string }[] = [
  { value: '', label: 'All categories' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Phone' },
  { value: 'may-tinh-bang', label: 'Tablet' },
  { value: 'phu-kien', label: 'Accessory' },
];

const GRADES: { value: string; label: string }[] = [
  { value: '', label: 'All grades' },
  { value: 'A', label: 'Grade A' },
  { value: 'B', label: 'Grade B' },
  { value: 'C', label: 'Grade C' },
  { value: 'Parts', label: 'Parts' },
];

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.products
      .list({
        q: q || undefined,
        category: (category as Category) || undefined,
        grade: (grade as Grade) || undefined,
      })
      .then(setProducts)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, category, grade]);

  return (
    <main>
      <div className="container">
        <div className="filter-bar">
          <input
            type="search"
            placeholder="Search products..."
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <select value={grade} onChange={e => setGrade(e.target.value)}>
            {GRADES.map(g => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>

        {error && <p className="form-error">{error}</p>}
        {loading && <p className="text-muted">Loading...</p>}

        {!loading && !error && products.length === 0 && (
          <p className="text-muted">No products found.</p>
        )}

        <div className="product-grid">
          {products.map(p => (
            <Link to={`/product/${p.id}`} key={p.id} className="product-card">
              {p.image ? (
                <img
                  src={`/${p.image}`}
                  alt={p.name}
                  className="product-card__img"
                />
              ) : (
                <div className="product-card__img-placeholder">📦</div>
              )}
              <div className="product-card__body">
                <div className="product-card__meta">
                  <GradeBadge grade={p.grade as Grade} />
                  {p.stock === 0 && <span className="sold-out-label">Sold out</span>}
                </div>
                <div className="product-card__name">{p.name}</div>
                {p.battery !== null && <BatteryBar pct={p.battery} />}
                <div className="product-card__price">
                  <Money value={p.price} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
