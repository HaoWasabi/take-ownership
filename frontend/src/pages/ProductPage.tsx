import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import type { Grade, Product } from '../api';
import { BatteryBar } from '../components/BatteryBar';
import { GradeBadge } from '../components/GradeBadge';
import { Money } from '../components/Money';
import { useCart } from '../CartContext';

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    api.products
      .get(id)
      .then(p => { setProduct(p); setQty(1); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <main><div className="container"><p className="text-muted">Loading...</p></div></main>;
  if (error) return <main><div className="container"><p className="form-error">{error}</p></div></main>;
  if (!product) return null;

  const soldOut = product.stock === 0;

  function handleAdd() {
    if (!product) return;
    addToCart(product, qty);
    navigate('/cart');
  }

  return (
    <main>
      <div className="container">
        <div className="product-detail">
          <div>
            {product.image ? (
              <img
                src={`/${product.image}`}
                alt={product.name}
                className="product-detail__img"
              />
            ) : (
              <div className="product-card__img-placeholder" style={{ borderRadius: 12, aspectRatio: '4/3' }}>📦</div>
            )}
          </div>
          <div className="product-detail__info">
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{product.name}</h1>

            <div className="flex-row">
              <GradeBadge grade={product.grade as Grade} long />
            </div>

            {product.battery !== null && (
              <div>
                <div className="text-muted" style={{ marginBottom: 6, fontSize: '0.85rem' }}>Battery</div>
                <BatteryBar pct={product.battery} />
              </div>
            )}

            <div className="product-detail__price">
              <Money value={product.price} />
            </div>

            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--color-midnight)', opacity: 0.8 }}>
              {product.description}
            </p>

            <p className="text-muted">
              {soldOut ? <span className="sold-out-label">Sold out</span> : `${product.stock} in stock`}
            </p>

            {!soldOut && (
              <div className="flex-row">
                <label htmlFor="qty" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Qty</label>
                <input
                  id="qty"
                  type="number"
                  className="qty-input"
                  min={1}
                  max={product.stock}
                  value={qty}
                  onChange={e => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
                />
              </div>
            )}

            <button
              className="btn btn-primary"
              disabled={soldOut}
              onClick={handleAdd}
              style={{ marginTop: 8 }}
            >
              {soldOut ? 'Sold out' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
