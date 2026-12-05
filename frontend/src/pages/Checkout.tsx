import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '../api';
import { useCart } from '../CartContext';
import { Money } from '../components/Money';

const SHIPPING_FREE = 500_000;
const SHIPPING_FEE = 30_000;

interface FormData {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
}

export function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const shipping = subtotal >= SHIPPING_FREE ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  // Redirect to cart if empty — after hooks
  if (items.length === 0) {
    void navigate('/cart');
    return null;
  }

  async function onSubmit(data: FormData) {
    setServerError('');
    setSubmitting(true);
    try {
      const result = await api.orders.place({
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        customer_email: data.customer_email,
        customer_address: data.customer_address,
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      clearCart();
      navigate('/confirmation', {
        state: { code: result.order_code, total: result.total },
      });
    } catch (e: unknown) {
      setServerError(e instanceof Error ? e.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <div className="container" style={{ maxWidth: 600 }}>
        <h1 className="page-title">Checkout</h1>

        <form
          className="checkout-form"
          onSubmit={handleSubmit(onSubmit)}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div className="form-group">
            <label htmlFor="customer_name">Name</label>
            <input
              id="customer_name"
              {...register('customer_name', {
                required: 'Name is required',
                validate: v => v.trim() !== '' || 'Name is required',
              })}
              placeholder="Your full name"
            />
            {errors.customer_name && (
              <span className="form-error field-error">{errors.customer_name.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="customer_phone">Phone</label>
            <input
              id="customer_phone"
              {...register('customer_phone', {
                required: 'Phone is required',
                pattern: {
                  value: /^0\d{9}$/,
                  message: 'Phone must be 10 digits starting with 0',
                },
              })}
              placeholder="0901234567"
            />
            {errors.customer_phone && (
              <span className="form-error field-error">{errors.customer_phone.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="customer_email">Email</label>
            <input
              id="customer_email"
              type="email"
              {...register('customer_email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
              placeholder="name@example.com"
            />
            {errors.customer_email && (
              <span className="form-error field-error">{errors.customer_email.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="customer_address">Address</label>
            <input
              id="customer_address"
              {...register('customer_address', {
                required: 'Address is required',
                validate: v => v.trim() !== '' || 'Address is required',
              })}
              placeholder="Delivery address"
            />
            {errors.customer_address && (
              <span className="form-error field-error">{errors.customer_address.message}</span>
            )}
          </div>

          {/* Order summary */}
          <div
            className="card"
            style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span>Subtotal</span><Money value={subtotal} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : <Money value={shipping} />}</span>
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontWeight: 700, fontSize: '1.05rem',
              marginTop: 4, paddingTop: 8,
              borderTop: '1px solid var(--color-bg)',
            }}>
              <span>Total</span><Money value={total} />
            </div>
          </div>

          {serverError && <p className="form-error">{serverError}</p>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>
      </div>
    </main>
  );
}
