import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api';
import type { Category, Grade, Product } from '../api';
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
    setError('');
    api.products
      .list({
        q: q || undefined,
        category: (category as Category) || undefined,
        grade: (grade as Grade) || undefined,
      })
      .then(setProducts)
      .catch((e: Error) => setError(e.message))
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
              {/* Image with sold-out overlay */}
              <div style={{ position: 'relative' }}>
                {imageUrl(p.image) ? (
                  <img
                    src={imageUrl(p.image)!}
                    alt={p.name}
                    className="product-card__img"
                  />
                ) : (
                  <div className="product-card__img-placeholder">📦</div>
                )}
                {p.stock === 0 && (
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: 'rgba(7,59,76,0.55)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{
                      color: '#fff', fontWeight: 700, fontSize: '0.85rem',
                      textTransform: 'uppercase', letterSpacing: '.08em',
                      background: 'rgba(0,0,0,0.35)', padding: '4px 12px', borderRadius: 999,
                    }}>Sold out</span>
                  </div>
                )}
              </div>

              <div className="product-card__body">
                <div className="product-card__meta">
                  <GradeBadge grade={p.grade as Grade} />
                </div>
                <div className="product-card__name">{p.name}</div>

                {/* Battery as number + bar */}
                {p.battery !== null && (
                  <div className="battery-bar">
                    <div className="battery-bar__track">
                      <div
                        className="battery-bar__fill"
                        style={{ width: `${p.battery}%` }}
                      />
                    </div>
                    <span className="battery-bar__pct">{p.battery}%</span>
                  </div>
                )}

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
