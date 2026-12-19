import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, formatCurrency } from '../api';

const STATUS_OPTIONS = ['Pending', 'Shipped', 'Delivered'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    apiRequest('/orders')
      .then((data) => setOrders(data))
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    setUpdatingId(orderId);
    setMessage(null);
    try {
      const updated = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
      setMessage({
        type: 'success',
        text: `Updated order #${orderId.slice(-8).toUpperCase()} to ${newStatus}.`,
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
      </div>

      <div className="admin-tabs">
        <Link to="/admin/products" className="btn btn-secondary btn-sm">
          Products
        </Link>
        <Link to="/admin/orders" className="btn btn-primary btn-sm">
          All Orders ({orders.length})
        </Link>
      </div>

      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Customer Orders</h2>

        {loading ? (
          <p className="muted">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="muted">No orders have been placed yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div>{order.user?.name || order.shippingAddress.fullName}</div>
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        {order.user?.email || '—'}
                      </div>
                    </td>
                    <td>
                      {order.items.map((item, idx) => (
                        <div key={`${order._id}-${idx}`} style={{ fontSize: '0.84rem' }}>
                          {item.name} &times; {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td>
                      <strong>{formatCurrency(order.totalPrice)}</strong>
                    </td>
                    <td>
                      <span className={`status-badge status-${order.status}`}>{order.status}</span>
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 140 }}
                        aria-label={`Status for order ${order._id}`}
                        disabled={updatingId === order._id}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
