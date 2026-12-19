import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest, FALLBACK_IMAGE, formatCurrency } from '../api';

export default function OrdersPage() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/orders/my')
      .then((data) => setOrders(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Loading your orders...</p>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
        <Link to="/" className="btn btn-secondary btn-sm">
          Shop More
        </Link>
      </div>

      {location.state?.orderPlaced && (
        <div className="alert alert-success">
          Your order has been placed successfully! You can track its status below.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No orders yet</h3>
          <p className="muted">Once you complete checkout, your orders will appear here.</p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="card" key={order._id}>
              <div className="order-header">
                <div>
                  <div style={{ fontWeight: 700 }}>Order #{order._id.slice(-8).toUpperCase()}</div>
                  <div className="muted" style={{ fontSize: '0.84rem' }}>
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <span className={`status-badge status-${order.status}`}>{order.status}</span>
              </div>

              <div className="order-items-list">
                {order.items.map((item, idx) => (
                  <div className="order-item-row" key={`${order._id}-${item.product}-${idx}`}>
                    <div className="order-item-left">
                      <img
                        src={item.imageUrl || FALLBACK_IMAGE}
                        alt={item.name}
                        className="order-thumb"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                      <span>
                        {item.name} <span className="muted">&times; {item.quantity}</span>
                      </span>
                    </div>
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <div className="muted" style={{ fontSize: '0.86rem' }}>
                  Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.address},{' '}
                  {order.shippingAddress.city} {order.shippingAddress.postalCode}
                </div>
                <div className="price">Total: {formatCurrency(order.totalPrice)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
