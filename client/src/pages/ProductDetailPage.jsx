import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest, FALLBACK_IMAGE, formatCurrency } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/products/${id}`)
      .then((data) => setProduct(data))
      .catch((error) => setMessage({ type: 'error', text: error.message }))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleAdd() {
    if (!user) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }

    setAdding(true);
    setMessage(null);
    try {
      await addToCart(product._id, quantity);
      setMessage({ type: 'success', text: `Added ${quantity} item(s) to your cart.` });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <p className="muted">Loading product...</p>;

  if (!product) {
    return (
      <div className="empty-state">
        <h2>Product not found</h2>
        <Link to="/" className="btn btn-primary">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p style={{ marginTop: 0 }}>
        <Link to="/" className="muted">
          &larr; Back to catalog
        </Link>
      </p>

      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card detail-layout">
        <img
          src={product.imageUrl || FALLBACK_IMAGE}
          alt={product.name}
          className="detail-image"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />

        <div>
          <span className="category-tag">{product.category}</span>
          <h1 className="page-title" style={{ marginTop: '0.6rem' }}>
            {product.name}
          </h1>
          <p className="price" style={{ fontSize: '1.5rem', margin: '0.6rem 0' }}>
            {formatCurrency(product.price)}
          </p>
          <p className="muted">{product.description}</p>

          <p className={`stock-text ${product.stock === 0 ? 'out' : ''}`} style={{ fontSize: '0.9rem' }}>
            {product.stock > 0 ? `${product.stock} available in stock` : 'Currently out of stock'}
          </p>

          {product.stock > 0 && (
            <div className="qty-row">
              <label htmlFor="qty-select">
                <strong>Quantity:</strong>
              </label>
              <input
                id="qty-select"
                type="number"
                className="input"
                style={{ width: 90 }}
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))
                }
              />
            </div>
          )}

          <div className="actions-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={product.stock === 0 || adding}
              onClick={handleAdd}
            >
              {product.stock === 0 ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
            {user && (
              <Link to="/cart" className="btn btn-secondary">
                Go to Cart
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
