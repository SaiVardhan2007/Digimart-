import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

function Home() {
  const { isAuthenticated, user } = useAuth();
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribeLoading, setSubscribeLoading] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState('');
  const [subscribeSuccess, setSubscribeSuccess] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubscribeLoading(true);
    setSubscribeMessage('');
    
    try {
      const response = await api.post('/api/subscriptions/subscribe', {
        email: subscribeEmail,
        source: 'homepage'
      });
      
      setSubscribeSuccess(true);
      setSubscribeMessage(response.data.message);
      setSubscribeEmail('');
    } catch (error) {
      setSubscribeSuccess(false);
      setSubscribeMessage(error.response?.data?.error || 'Failed to subscribe. Please try again.');
    } finally {
      setSubscribeLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="hero-section">
        <h1>🚀 Welcome to Digimart!</h1>
        <p className="hero-subtitle">
          Your premier digital marketplace for creators and customers
        </p>
        
        {isAuthenticated ? (
          <div className="welcome-message">
            <p>Welcome back, <strong>{user?.username}</strong>! 🎉</p>
            <div className="hero-actions">
              <Link to="/dashboard" className="btn btn-primary">
                👤 Go to Dashboard
              </Link>
              <Link to="/products" className="btn btn-secondary">
                🛍️ Browse Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary">
              🔐 Get Started
            </Link>
            <Link to="/products" className="btn btn-secondary">
              🛍️ Browse Products
            </Link>
          </div>
        )}
      </div>

      <div className="features-section">
        <h2>✨ What We Offer</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>For Creators</h3>
            <p>Upload and sell your digital products to a global audience</p>
            <ul>
              <li>Easy product management</li>
              <li>Secure payment processing</li>
              <li>Analytics and insights</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🛍️</div>
            <h3>For Customers</h3>
            <p>Discover unique digital products from talented creators</p>
            <ul>
              <li>Wide variety of products</li>
              <li>Secure transactions</li>
              <li>Instant downloads</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Fast & Secure</h3>
            <p>Built with modern technology for the best experience</p>
            <ul>
              <li>JWT authentication</li>
              <li>Secure password hashing</li>
              <li>Role-based access control</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="tech-section">
        <h2>🛠️ Built With Modern Technology</h2>
        <div className="tech-grid">
          <div className="tech-item">
            <h4>Frontend</h4>
            <p>React 18 with modern hooks and functional components</p>
          </div>
          <div className="tech-item">
            <h4>Backend</h4>
            <p>Node.js with Express.js and MongoDB</p>
          </div>
          <div className="tech-item">
            <h4>Authentication</h4>
            <p>JWT tokens with bcrypt password hashing</p>
          </div>
          <div className="tech-item">
            <h4>Database</h4>
            <p>MongoDB with Mongoose ODM</p>
          </div>
        </div>
      </div>

      <div className="contact-section">
        <h2>📞 Contact Us</h2>
        <div className="contact-grid">
          <div className="contact-info">
            <h3>Get in Touch</h3>
            <div className="contact-item">
              <span className="contact-icon">📱</span>
              <a href="https://wa.me/919390927165" target="_blank" rel="noopener noreferrer" className="contact-link">
                WhatsApp: +91 9390927165
              </a>
            </div>
            <div className="contact-item">
              <span className="contact-icon">📧</span>
              <a href="mailto:polampallisaivardhan2007@gmail.com" className="contact-link">
                Email: polampallisaivardhan2007@gmail.com
              </a>
            </div>
            <div className="contact-item">
              <span className="contact-icon">📞</span>
              <span className="contact-text">Phone: +91 9390927165</span>
            </div>
          </div>
          
          <div className="newsletter-signup">
            <h3>📬 Stay Updated</h3>
            <p>Subscribe to our newsletter for the latest updates and offers!</p>
            <form className="subscribe-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email address"
                value={subscribeEmail}
                onChange={(e) => setSubscribeEmail(e.target.value)}
                required
                className="subscribe-input"
              />
              <button type="submit" className="btn btn-primary" disabled={subscribeLoading}>
                {subscribeLoading ? '⏳ Subscribing...' : '📧 Subscribe'}
              </button>
            </form>
            {subscribeMessage && (
              <div className={`subscribe-message ${subscribeSuccess ? 'success' : 'error'}`}>
                {subscribeMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="footer-section">
        <p>🎉 Ready to explore? Start by browsing our product catalog or creating an account!</p>
        <div className="footer-actions">
          <Link to="/products" className="btn btn-primary">
            🛍️ Browse Products
          </Link>
          <Link to="/login" className="btn btn-secondary">
            🔐 Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home; 