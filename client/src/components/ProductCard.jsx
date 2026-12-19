import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FALLBACK_IMAGE, formatCurrency } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, onMessage }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  async function handleAddToCart() {
    if (!user) {
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      await addToCart(product._id, 1);
      onMessage?.({ type: 'success', text: `Added "${product.name}" to your cart.` });
    } catch (error) {
      onMessage?.({ type: 'error', text: error.message });
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-image-wrap">
        <img
          src={product.imageUrl || FALLBACK_IMAGE}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span className="category-tag">{product.category}</span>
          <span className={`stock-text ${product.stock === 0 ? 'out' : ''}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <Link to={`/products/${product._id}`}>
          <h3 className="product-title">{product.name}</h3>
        </Link>
        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <span className="price">{formatCurrency(product.price)}</span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={product.stock === 0 || adding}
            onClick={handleAddToCart}
          >
            {product.stock === 0 ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
