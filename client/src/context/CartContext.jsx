import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = { items: [], totalItems: 0, totalPrice: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/cart');
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load cart when user logs in; clear when user logs out
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  async function addToCart(productId, quantity = 1) {
    const data = await apiRequest('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
    setCart(data);
    return data;
  }

  async function updateQuantity(productId, quantity) {
    const data = await apiRequest(`/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    setCart(data);
    return data;
  }

  async function removeItem(productId) {
    const data = await apiRequest(`/cart/${productId}`, {
      method: 'DELETE',
    });
    setCart(data);
    return data;
  }

  function resetCartLocal() {
    setCart(EMPTY_CART);
  }

  return (
    <CartContext.Provider
      value={{ cart, loading, fetchCart, addToCart, updateQuantity, removeItem, resetCartLocal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
