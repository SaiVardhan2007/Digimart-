import React from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import '../App.css';

function ShoppingCart() {
  const { cartItems, cartTotal, itemCount, loading, error, updateCartItem, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  // Handle quantity change
  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      await removeFromCart(productId);
    } else {
      await updateCartItem(productId, newQuantity);
    }
  };

  // Handle remove item
  const handleRemoveItem = async (productId) => {
    if (window.confirm('Are you sure you want to remove this item from your cart?')) {
      await removeFromCart(productId);
    }
  };

  // Handle clear cart
  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) {
      await clearCart();
    }
  };

  // If not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="cart-container">
        <div className="cart-header">
          <h2>🛒 Shopping Cart</h2>
        </div>
        <div className="cart-login-prompt">
          <p>Please log in to view your shopping cart.</p>
          <Link to="/login" className="btn btn-primary">
            🔐 Login
          </Link>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="cart-container">
        <div className="cart-header">
          <h2>🛒 Shopping Cart</h2>
        </div>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your cart...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="cart-container">
        <div className="cart-header">
          <h2>🛒 Shopping Cart</h2>
        </div>
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
          <button 
            className="btn btn-primary btn-sm"
            onClick={() => window.location.reload()}
            style={{ marginLeft: '1rem' }}
          >
            🔄 Retry
          </button>
        </div>
      </div>
    );
  }

  // Empty cart state
  if (itemCount === 0) {
    return (
      <div className="cart-container">
        <div className="cart-header">
          <h2>🛒 Shopping Cart</h2>
        </div>
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Start shopping to add items to your cart!</p>
          <Link to="/products" className="btn btn-primary">
            🛍️ Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h2>🛒 Shopping Cart</h2>
        <p>You have {itemCount} item{itemCount !== 1 ? 's' : ''} in your cart</p>
      </div>

      {/* Cart Items */}
      <div className="cart-items">
        {cartItems.map((item) => (
          <div key={item.productId} className="cart-item">
            {/* Product Image */}
            <div className="cart-item-image">
              {item.product?.imageUrl ? (
                <img 
                  src={item.product.imageUrl} 
                  alt={item.product.title}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className="cart-item-image-placeholder">
                <span className="placeholder-icon">
                  {item.product?.category === 'website' ? '🌐' : 
                   item.product?.category === 'online_course' ? '🎓' : '📚'}
                </span>
              </div>
            </div>

            {/* Product Info */}
            <div className="cart-item-info">
              <h3 className="cart-item-title">{item.product?.title || 'Unknown Product'}</h3>
              <p className="cart-item-category">
                {item.product?.category === 'website' ? '🌐 Website' : 
                 item.product?.category === 'online_course' ? '🎓 Online Course' : '📚 E-Book'}
              </p>
              <p className="cart-item-creator">
                by {item.product?.creator?.username || 'Unknown Creator'}
              </p>
            </div>

            {/* Quantity Controls */}
            <div className="cart-item-quantity">
              <label htmlFor={`quantity-${item.productId}`}>Qty:</label>
              <div className="quantity-controls">
                <button
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  -
                </button>
                <input
                  id={`quantity-${item.productId}`}
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => handleQuantityChange(item.productId, parseInt(e.target.value) || 1)}
                  className="quantity-input"
                />
                <button
                  className="quantity-btn"
                  onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>

            {/* Price */}
            <div className="cart-item-price">
              <span className="price">${item.product?.price || 0}</span>
              <span className="item-total">Total: ${(item.product?.price || 0) * item.quantity}</span>
            </div>

            {/* Remove Button */}
            <div className="cart-item-actions">
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleRemoveItem(item.productId)}
                title="Remove item"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Summary */}
      <div className="cart-summary">
        <div className="cart-total">
          <h3>Cart Total: ${cartTotal.toFixed(2)}</h3>
        </div>
        
        <div className="cart-actions">
          <button
            className="btn btn-secondary"
            onClick={handleClearCart}
          >
            🗑️ Clear Cart
          </button>
          
          <Link to="/checkout" className="btn btn-primary">
            💳 Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ShoppingCart; 