import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderAPI } from '../services/api';
import '../App.css';

function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartTotal, itemCount, clearCart } = useCart();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: user?.username || '',
    email: user?.email || ''
  });
  const [orderId, setOrderId] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);

  // Redirect if cart is empty
  useEffect(() => {
    if (itemCount === 0) {
      navigate('/cart');
    }
  }, [itemCount, navigate]);

  // Handle customer info change
  const handleCustomerInfoChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!customerInfo.name.trim() || !customerInfo.email.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Prepare cart items for the order
      const orderItems = cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
        title: item.product.title,
        category: item.product.category
      }));

      // Create payment intent
      const response = await orderAPI.createPaymentIntent(orderItems, customerInfo);
      
      if (response.success) {
        setOrderId(response.data.orderId);
        setClientSecret(response.data.clientSecret);
        
        // For now, we'll simulate a successful payment
        // In a real app, you'd integrate with Stripe.js here
        await handlePaymentSuccess(response.data.orderId, 'pi_simulated_success');
      }
    } catch (err) {
      setError(err.error || 'Failed to create payment intent');
    } finally {
      setLoading(false);
    }
  };

  // Handle successful payment
  const handlePaymentSuccess = async (orderId, paymentIntentId) => {
    try {
      setLoading(true);
      
      // Confirm payment with backend
      const response = await orderAPI.confirmPayment(orderId, paymentIntentId);
      
      if (response.success) {
        // Clear cart
        await clearCart();
        
        // Redirect to success page
        navigate(`/order-success/${orderId}`);
      }
    } catch (err) {
      setError(err.error || 'Failed to confirm payment');
    } finally {
      setLoading(false);
    }
  };

  // Handle payment failure
  const handlePaymentFailure = (error) => {
    setError(`Payment failed: ${error.message}`);
  };

  // Format cart items for display
  const formatCartItems = () => {
    return cartItems.map(item => ({
      ...item,
      total: (item.product?.price || 0) * item.quantity
    }));
  };

  if (itemCount === 0) {
    return null; // Will redirect due to useEffect
  }

  return (
    <div className="container">
      <div className="checkout-header">
        <h1>💳 Checkout</h1>
        <p>Complete your purchase</p>
      </div>

      <div className="checkout-content">
        <div className="checkout-form-section">
          <h2>📝 Customer Information</h2>
          
          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={customerInfo.name}
                onChange={handleCustomerInfoChange}
                required
                className="form-input"
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={customerInfo.email}
                onChange={handleCustomerInfoChange}
                required
                className="form-input"
                placeholder="Enter your email address"
              />
            </div>

            {error && (
              <div className="alert alert-error">
                <strong>Error:</strong> {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? '⏳ Processing...' : '💳 Proceed to Payment'}
            </button>
          </form>
        </div>

        <div className="checkout-summary-section">
          <h2>🛒 Order Summary</h2>
          
          <div className="order-items">
            {formatCartItems().map((item) => (
              <div key={item.productId} className="order-item">
                <div className="order-item-info">
                  <h4>{item.product.title}</h4>
                  <p className="order-item-category">
                    {item.product.category === 'website' ? '🌐 Website' : 
                     item.product.category === 'online_course' ? '🎓 Online Course' : '📚 E-Book'}
                  </p>
                  <p className="order-item-creator">
                    by {item.product.creator?.username || 'Unknown Creator'}
                  </p>
                </div>
                
                <div className="order-item-details">
                  <span className="order-item-quantity">Qty: {item.quantity}</span>
                  <span className="order-item-price">${item.total.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="order-total">
            <div className="total-line">
              <span>Subtotal:</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="total-line">
              <span>Tax:</span>
              <span>$0.00</span>
            </div>
            <div className="total-line total-final">
              <span>Total:</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="order-notes">
            <p><strong>Note:</strong> This is a digital product purchase. You will receive download links via email after payment confirmation.</p>
          </div>
        </div>
      </div>

      {/* Payment Processing Section */}
      {loading && (
        <div className="payment-processing">
          <div className="spinner"></div>
          <h3>Processing Payment...</h3>
          <p>Please wait while we process your payment securely.</p>
        </div>
      )}

      {/* Stripe Integration Placeholder */}
      {clientSecret && (
        <div className="stripe-integration">
          <h3>🔒 Secure Payment</h3>
          <p>Payment intent created successfully. In a production app, this would integrate with Stripe.js for secure payment processing.</p>
          <div className="stripe-demo">
            <p><strong>Demo Mode:</strong> Simulating successful payment...</p>
            <button
              className="btn btn-success"
              onClick={() => handlePaymentSuccess(orderId, 'pi_demo_success')}
            >
              ✅ Simulate Payment Success
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkout; 