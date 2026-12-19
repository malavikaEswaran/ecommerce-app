import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    apiRequest('/products/categories')
      .then((data) => setCategories(['All', ...data]))
      .catch(() => setCategories(['All']));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category && category !== 'All') params.set('category', category);

    const query = params.toString() ? `?${params.toString()}` : '';

    // Slight debounce so typing in the search bar feels smooth
    const timer = setTimeout(() => {
      apiRequest(`/products${query}`)
        .then((data) => {
          if (!cancelled) setProducts(data);
        })
        .catch((error) => {
          if (!cancelled) setMessage({ type: 'error', text: error.message });
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, category]);

  return (
    <div>
      <section className="hero">
        <h1>Simple essentials, delivered fast.</h1>
        <p>
          Browse curated electronics, apparel, accessories, and home goods. Sign in to add items to
          your cart and track your orders.
        </p>
      </section>

      {message && (
        <div className={`alert alert-${message.type}`} role="status">
          {message.text}
        </div>
      )}

      <div className="filters-bar">
        <input
          type="search"
          className="search-input"
          placeholder="Search products by name, description, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h3>No products found</h3>
          <p className="muted">Try a different search term or pick another category.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onMessage={setMessage} />
          ))}
        </div>
      )}
    </div>
  );
}
