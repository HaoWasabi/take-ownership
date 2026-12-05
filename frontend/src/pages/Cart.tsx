import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import { Money } from '../components/Money';

const SHIPPING_FREE = 500_000;
const SHIPPING_FEE = 30_000;

export function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const shipping = subtotal >= SHIPPING_FREE ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <main>
        <div className="container">
          <h1 className="page-title">Cart</h1>
          <p className="text-muted">Your cart is empty.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>
            Browse products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="container">
        <h1 className="page-title">Cart</h1>

        <div className="card" style={{ padding: '0 8px' }}>
          <table className="cart-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ padding: '10px 8px', textAlign: 'left', fontSize: '0.8rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                  Product
                </th>
                <th style={{ padding: '10px 8px', textAlign: 'center', fontSize: '0.8rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                  Qty
                </th>
                <th style={{ padding: '10px 8px', textAlign: 'right', fontSize: '0.8rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                  Price
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.product.id}>
                  <td>
                    <Link to={`/product/${item.product.id}`} style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {item.product.name}
                    </Link>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="qty-input"
                      min={1}
                      max={item.product.stock}
                      value={item.quantity}
                      onChange={e => updateQty(item.product.id, Number(e.target.value))}
                    />
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
                    <Money value={item.product.price * item.quantity} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                      onClick={() => removeItem(item.product.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="cart-summary">
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}><Money value={subtotal} /></span>
          </div>
          <div className="cart-summary-row">
            <span>Shipping</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>
              {shipping === 0 ? 'Free' : <Money value={shipping} />}
            </span>
          </div>
          <div className="cart-summary-row total">
            <span>Total</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}><Money value={total} /></span>
          </div>
          <Link to="/checkout" className="btn btn-primary" style={{ marginTop: 8 }}>
            Proceed to checkout
          </Link>
        </div>
      </div>
    </main>
  );
}
