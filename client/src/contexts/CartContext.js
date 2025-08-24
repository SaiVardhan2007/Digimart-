import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { cartAPI } from '../services/api';

// Create the cart context
const CartContext = createContext();

// Custom hook to use the cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// CartProvider component
export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load cart when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    } else {
      // Clear cart when user logs out
      setCartItems([]);
      setCartTotal(0);
      setItemCount(0);
    }
  }, [isAuthenticated]);

  // Load cart from backend
  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await cartAPI.getCart();
      
      if (response.success) {
        setCartItems(response.data.items || []);
        setCartTotal(response.data.total || 0);
        setItemCount(response.data.itemCount || 0);
      }
    } catch (err) {
      setError(err.error || 'Failed to load cart');
      console.error('Error loading cart:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add item to cart
  const addToCart = async (product, quantity = 1) => {
    try {
      setError(null);
      
      const response = await cartAPI.addToCart(product._id, quantity);
      
      if (response.success) {
        setCartItems(response.data.items || []);
        setCartTotal(response.data.total || 0);
        setItemCount(response.data.itemCount || 0);
        
        return { success: true };
      }
    } catch (err) {
      setError(err.error || 'Failed to add item to cart');
      return { 
        success: false, 
        error: err.error || 'Failed to add item to cart' 
      };
    }
  };

  // Update item quantity in cart
  const updateCartItem = async (productId, quantity) => {
    try {
      setError(null);
      
      const response = await cartAPI.updateCartItem(productId, quantity);
      
      if (response.success) {
        setCartItems(response.data.items || []);
        setItemCount(response.data.itemCount || 0);
        
        // Recalculate total
        const newTotal = response.data.items.reduce((sum, item) => {
          const cartItem = cartItems.find(ci => ci.productId === item.productId);
          if (cartItem) {
            return sum + (cartItem.product.price * item.quantity);
          }
          return sum;
        }, 0);
        setCartTotal(newTotal);
        
        return { success: true };
      }
    } catch (err) {
      setError(err.error || 'Failed to update cart item');
      return { 
        success: false, 
        error: err.error || 'Failed to update cart item' 
      };
    }
  };

  // Remove item from cart
  const removeFromCart = async (productId) => {
    try {
      setError(null);
      
      const response = await cartAPI.removeFromCart(productId);
      
      if (response.success) {
        setCartItems(response.data.items || []);
        setItemCount(response.data.itemCount || 0);
        
        // Recalculate total
        const newTotal = response.data.items.reduce((sum, item) => {
          const cartItem = cartItems.find(ci => ci.productId === item.productId);
          if (cartItem) {
            return sum + (cartItem.product.price * item.quantity);
          }
          return sum;
        }, 0);
        setCartTotal(newTotal);
        
        return { success: true };
      }
    } catch (err) {
      setError(err.error || 'Failed to remove item from cart');
      return { 
        success: false, 
        error: err.error || 'Failed to remove item from cart' 
      };
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    try {
      setError(null);
      
      const response = await cartAPI.clearCart();
      
      if (response.success) {
        setCartItems([]);
        setCartTotal(0);
        setItemCount(0);
        
        return { success: true };
      }
    } catch (err) {
      setError(err.error || 'Failed to clear cart');
      return { 
        success: false, 
        error: err.error || 'Failed to clear cart' 
      };
    }
  };

  // Check if product is in cart
  const isInCart = (productId) => {
    return cartItems.some(item => item.productId === productId);
  };

  // Get quantity of product in cart
  const getCartItemQuantity = (productId) => {
    const cartItem = cartItems.find(item => item.productId === productId);
    return cartItem ? cartItem.quantity : 0;
  };

  // Calculate cart total (fallback)
  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      if (item.product && item.product.price) {
        return sum + (item.product.price * item.quantity);
      }
      return sum;
    }, 0);
  };

  // Refresh cart data
  const refreshCart = () => {
    if (isAuthenticated) {
      loadCart();
    }
  };

  const value = {
    cartItems,
    cartTotal,
    itemCount,
    loading,
    error,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    isInCart,
    getCartItemQuantity,
    calculateTotal,
    refreshCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}; 