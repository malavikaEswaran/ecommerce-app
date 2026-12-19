import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FALLBACK_IMAGE, formatCurrency } from '../api';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem } = useCart();
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function handleUpdate(productId, nextQty) {
    setError('');
    setBusyId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(productId) {
    setError('');
    setBusyId(productId);
    try {
      await removeItem(productId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="muted">Loading cart...</p>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Your Cart</h1>
        <Link to="/" className="btn btn-secondary btn-sm">
          Continue Shopping
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {cart.items.length === 0 ? (
        <div className="empty-state">
          <h3>Your cart is empty</h3>
          <p className="muted">Browse the catalog and add products to get started.</p>
          <Link to="/" className="btn btn-primary">
            Shop Products
          </Link>
        </div>
      ) : (
        <div className="two-col">
          <div className="card">
            {cart.items.map(({ product, quantity }) => (
              <div className="cart-item" key={product._id}>
                <img
                  src={product.imageUrl || FALLBACK_IMAGE}
                  alt={product.name}
                  className="cart-thumb"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />

                <div>
                  <Link to={`/products/${product._id}`}>
                    <strong>{product.name}</strong>
                  </Link>
                  <div className="muted" style={{ fontSize: '0.86rem' }}>
                    {formatCurrency(product.price)} each &bull; {product.stock} in stock
                  </div>

                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Decrease quantity"
                      disabled={busyId === product._id}
                      onClick={() => handleUpdate(product._id, quantity - 1)}
                    >
                      -
                    </button>
                    <span className="qty-value">{quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Increase quantity"
                      disabled={busyId === product._id || quantity >= product.stock}
                      onClick={() => handleUpdate(product._id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-actions" style={{ textAlign: 'right' }}>
                  <div className="price">{formatCurrency(product.price * quantity)}</div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '0.45rem' }}
                    disabled={busyId === product._id}
                    onClick={() => handleRemove(product._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Order Summary</h2>
            <div className="summary-row">
              <span className="muted">Items ({cart.totalItems})</span>
              <span>{formatCurrency(cart.totalPrice)}</span>
            </div>
            <div className="summary-row">
              <span className="muted">Shipping</span>
              <span>Free</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>{formatCurrency(cart.totalPrice)}</span>
            </div>
            <Link to="/checkout" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }}>
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
