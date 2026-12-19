import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, formatCurrency } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, resetCartLocal } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({ shippingAddress: form }),
      });
      resetCartLocal();
      navigate('/orders', { state: { orderPlaced: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Nothing to check out</h2>
        <p className="muted">Add some items to your cart before placing an order.</p>
        <Link to="/" className="btn btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title" style={{ marginBottom: '1rem' }}>
        Checkout
      </h1>

      <div className="alert alert-info">
        <strong>Simulated Checkout:</strong> No real payment is processed or charged in this demo
        application.
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="two-col">
        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Shipping Details</h2>

          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className="input"
              required
              value={form.fullName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Street Address</label>
            <input
              id="address"
              name="address"
              type="text"
              className="input"
              required
              placeholder="123 Main Street, Apt 4B"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                type="text"
                className="input"
                required
                placeholder="Austin"
                value={form.city}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                className="input"
                required
                placeholder="78701"
                value={form.postalCode}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <input
              type="text"
              className="input"
              disabled
              value="Simulated Order Payment (No charge)"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Placing Order...' : `Place Order (${formatCurrency(cart.totalPrice)})`}
          </button>
        </form>

        <aside className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Items in Order</h2>
          <div className="order-items-list">
            {cart.items.map(({ product, quantity }) => (
              <div className="order-item-row" key={product._id}>
                <span>
                  {product.name} <span className="muted">&times; {quantity}</span>
                </span>
                <strong>{formatCurrency(product.price * quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatCurrency(cart.totalPrice)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
