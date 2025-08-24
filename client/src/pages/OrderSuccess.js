import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { orderAPI } from '../services/api';
import '../App.css';

function OrderSuccess() {
  const { orderId } = useParams();
  const { user } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load order details
  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await orderAPI.getOrder(orderId);
      
      if (response.success) {
        setOrder(response.data);
      }
    } catch (err) {
      setError(err.error || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
          <button 
            className="btn btn-primary btn-sm"
            onClick={loadOrder}
            style={{ marginLeft: '1rem' }}
          >
            🔄 Retry
          </button>
        </div>
      </div>
    );
  }

  // Order not found
  if (!order) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <strong>Order Not Found:</strong> The specified order could not be found.
          <Link to="/dashboard" className="btn btn-primary btn-sm" style={{ marginLeft: '1rem' }}>
            🏠 Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="order-success-header">
        <div className="success-icon">✅</div>
        <h1>🎉 Order Successful!</h1>
        <p>Thank you for your purchase. Your order has been confirmed.</p>
      </div>

      <div className="order-details">
        <div className="order-info-section">
          <h2>📋 Order Information</h2>
          
          <div className="order-info-grid">
            <div className="info-item">
              <span className="info-label">Order ID:</span>
              <span className="info-value">{order._id}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Order Date:</span>
              <span className="info-value">
                {new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className={`status-badge status-${order.status}`}>
                {order.statusDisplay || order.status}
              </span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Total Amount:</span>
              <span className="info-value total-amount">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="customer-info-section">
          <h2>👤 Customer Information</h2>
          
          <div className="customer-info">
            <p><strong>Name:</strong> {order.customerInfo.name}</p>
            <p><strong>Email:</strong> {order.customerInfo.email}</p>
          </div>
        </div>

        <div className="order-items-section">
          <h2>🛍️ Order Items</h2>
          
          <div className="order-items-list">
            {order.items.map((item, index) => (
              <div key={index} className="order-item-card">
                <div className="order-item-header">
                  <h4>{item.title}</h4>
                  <span className="order-item-category">
                    {item.category === 'website' ? '🌐 Website' : 
                     item.category === 'online_course' ? '🎓 Online Course' : '📚 E-Book'}
                  </span>
                </div>
                
                <div className="order-item-details">
                  <span className="quantity">Quantity: {item.quantity}</span>
                  <span className="price">${item.price.toFixed(2)}</span>
                  <span className="item-total">Total: ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="delivery-info-section">
          <h2>📦 Delivery Information</h2>
          
          <div className="delivery-info">
            <p><strong>Delivery Method:</strong> Digital Download</p>
            <p><strong>Status:</strong> 
              {order.delivery.delivered ? (
                <span className="status-badge status-delivered">✅ Delivered</span>
              ) : (
                <span className="status-badge status-processing">⏳ Processing</span>
              )}
            </p>
            
            {order.delivery.delivered && order.delivery.deliveredAt && (
              <p><strong>Delivered:</strong> 
                {new Date(order.delivery.deliveredAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            )}
          </div>
        </div>

        <div className="next-steps-section">
          <h2>🚀 What's Next?</h2>
          
          <div className="next-steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h4>Order Processing</h4>
                <p>Your order is being processed and will be delivered shortly.</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h4>Digital Delivery</h4>
                <p>You'll receive download links and access instructions via email.</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h4>Enjoy Your Purchase</h4>
                <p>Download and start using your digital products immediately!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="order-actions">
        <Link to="/dashboard" className="btn btn-secondary">
          🏠 Go to Dashboard
        </Link>
        
        <Link to="/products" className="btn btn-primary">
          🛍️ Continue Shopping
        </Link>
      </div>

      <div className="order-support">
        <h3>❓ Need Help?</h3>
        <p>If you have any questions about your order, please contact our support team.</p>
        <p><strong>Email:</strong> support@digimart.com</p>
        <p><strong>Order Reference:</strong> {order._id}</p>
      </div>
    </div>
  );
}

export default OrderSuccess; 