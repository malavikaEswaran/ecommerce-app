import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, FALLBACK_IMAGE, formatCurrency } from '../api';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  imageUrl: '',
  stock: '',
  category: '',
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await apiRequest('/products');
      setProducts(data);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      imageUrl: product.imageUrl,
      stock: String(product.stock),
      category: product.category,
    });
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      imageUrl: form.imageUrl.trim(),
      stock: Number(form.stock),
      category: form.category.trim(),
    };

    try {
      if (editingId) {
        await apiRequest(`/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setMessage({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMessage({ type: 'success', text: 'New product created.' });
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadProducts();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(`Delete "${product.name}"?`);
    if (!confirmed) return;

    setMessage(null);
    try {
      await apiRequest(`/products/${product._id}`, { method: 'DELETE' });
      if (editingId === product._id) cancelEdit();
      setMessage({ type: 'success', text: `Deleted "${product.name}".` });
      await loadProducts();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
      </div>

      <div className="admin-tabs">
        <Link to="/admin/products" className="btn btn-primary btn-sm">
          Products ({products.length})
        </Link>
        <Link to="/admin/orders" className="btn btn-secondary btn-sm">
          All Orders
        </Link>
      </div>

      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <form className="card" style={{ marginBottom: '1.5rem' }} onSubmit={handleSubmit}>
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="prod-name">Product Name</label>
            <input
              id="prod-name"
              name="name"
              type="text"
              className="input"
              required
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-category">Category</label>
            <input
              id="prod-category"
              name="category"
              type="text"
              className="input"
              required
              placeholder="e.g. Electronics, Apparel, Home"
              value={form.category}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-price">Price (USD)</label>
            <input
              id="prod-price"
              name="price"
              type="number"
              className="input"
              required
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-stock">Stock Quantity</label>
            <input
              id="prod-stock"
              name="stock"
              type="number"
              className="input"
              required
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
            />
          </div>

          <div className="form-group full">
            <label htmlFor="prod-image">Image URL</label>
            <input
              id="prod-image"
              name="imageUrl"
              type="url"
              className="input"
              required
              placeholder="https://example.com/product.jpg"
              value={form.imageUrl}
              onChange={handleChange}
            />
          </div>

          <div className="form-group full">
            <label htmlFor="prod-desc">Description</label>
            <textarea
              id="prod-desc"
              name="description"
              className="textarea"
              required
              value={form.description}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Product'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>Product Catalog</h2>

        {loading ? (
          <p className="muted">Loading products...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="table-product">
                        <img
                          src={product.imageUrl || FALLBACK_IMAGE}
                          alt={product.name}
                          className="table-thumb"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                        />
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      <span className={`stock-text ${product.stock === 0 ? 'out' : ''}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <div className="actions-row">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEdit(product)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(product)}
                        >
                          Delete
                        </button>
                      </div>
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
