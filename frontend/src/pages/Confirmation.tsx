import { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import type { PlaceOrderResult } from '../api';
import { Money } from '../components/Money';

export function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state as PlaceOrderResult | null;

  useEffect(() => {
    if (!result) navigate('/');
  }, [result, navigate]);

  if (!result) return null;

  return (
    <main>
      <div className="container">
        <div className="confirmation-box">
          <div style={{ fontSize: '2.5rem' }}>✓</div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Order placed</h1>
          <p className="text-muted">Your order code:</p>
          <span className="order-code">{result.order_code}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.9rem', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span><Money value={result.subtotal} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Shipping</span>
              <span>{result.shipping_fee === 0 ? 'Free' : <Money value={result.shipping_fee} />}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', paddingTop: 8, borderTop: '1px solid var(--color-bg)' }}>
              <span>Total</span><Money value={result.total} />
            </div>
          </div>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 8 }}>
            Back to store
          </Link>
        </div>
      </div>
    </main>
  );
}
