import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';

export function Header() {
  const { totalItems } = useCart();

  return (
    <header className="site-header">
      <div className="container">
        <Link to="/" className="logo">Take Ownership</Link>
        <nav>
          <Link to="/">Store</Link>
          <Link to="/admin/products">Products</Link>
          <Link to="/admin/orders">Orders</Link>
          <Link to="/cart" className="cart-link">
            Cart
            {totalItems > 0 && (
              <span className="cart-badge">{totalItems}</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
