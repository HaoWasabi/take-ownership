import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Money } from '../components/Money';

interface ConfirmationState {
  code: string;
  total: number;
}

export function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ConfirmationState | null;

  useEffect(() => {
    if (!state) {
      void navigate('/');
    }
  }, [state, navigate]);

  if (!state) return null;

  return (
    <main>
      <div className="container">
        <div className="confirmation-box">
          <div style={{ fontSize: '2.5rem' }}>✓</div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Order placed</h1>
          <p className="text-muted">Your order code:</p>
          <span className="order-code confirmation-code">{state.code}</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', width: '100%', paddingTop: 8 }}>
            <span>Total</span>
            <Money value={state.total} />
          </div>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 8 }}>
            Back to store
          </Link>
        </div>
      </div>
    </main>
  );
}
