import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-dot" />
          ShopNest
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Products
          </NavLink>

          {user && (
            <>
              <NavLink to="/cart" className="nav-link" onClick={closeMenu}>
                Cart
                {cart.totalItems > 0 && <span className="cart-badge">{cart.totalItems}</span>}
              </NavLink>
              <NavLink to="/orders" className="nav-link" onClick={closeMenu}>
                My Orders
              </NavLink>
            </>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin/products" className="nav-link" onClick={closeMenu}>
                Manage Products
              </NavLink>
              <NavLink to="/admin/orders" className="nav-link" onClick={closeMenu}>
                Manage Orders
              </NavLink>
            </>
          )}

          {user ? (
            <>
              <span className="nav-user">
                Hi, <strong>{user.name}</strong> {isAdmin ? '(Admin)' : ''}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link" onClick={closeMenu}>
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
