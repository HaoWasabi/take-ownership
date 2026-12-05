import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Order } from '../api';
import { Money } from '../components/Money';

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled'] as const;

function statusClass(status: string) {
  return `status-badge status-${status.toLowerCase()}`;
}

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function refresh() {
    setLoading(true);
    api.orders
      .list()
      .then(setOrders)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  async function handleStatus(order: Order, status: string) {
    try {
      await api.orders.updateStatus(order.id, status);
      refresh();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Error updating status');
    }
  }

  return (
    <main>
      <div className="container">
        <h1 className="page-title">Orders</h1>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <p className="text-muted">Loading…</p>
        ) : orders.length === 0 ? (
          <p className="text-muted">No orders yet.</p>
        ) : (
          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order code</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                        {o.order_code}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{o.customer_name}</div>
                      <div className="text-muted">{o.customer_phone}</div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      <Money value={o.total} />
                    </td>
                    <td>
                      <span className={statusClass(o.status)} style={{ marginBottom: 6, display: 'inline-block' }}>
                        {o.status}
                      </span>
                      <br />
                      <select
                        value={o.status}
                        onChange={e => handleStatus(o, e.target.value)}
                        className="status-select"
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-muted">
                      {new Date(o.created_at).toLocaleDateString('vi-VN')}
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
