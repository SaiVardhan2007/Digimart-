import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

function Navigation() {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="nav">
      <ul>
        <li><Link to="/">🏠 Home</Link></li>
        <li><Link to="/products">🛍️ Products</Link></li>
        
        {isAuthenticated ? (
          <>
            <li><Link to="/cart">🛒 Cart {itemCount > 0 && `(${itemCount})`}</Link></li>
            <li><Link to="/dashboard">👤 Dashboard</Link></li>
            {user?.role === 'admin' && (
              <li><Link to="/admin">⚙️ Admin</Link></li>
            )}
            <li>
              <button 
                onClick={handleLogout}
                className="nav-logout-btn"
              >
                🚪 Logout
              </button>
            </li>
          </>
        ) : (
          <li><Link to="/login">🔐 Login</Link></li>
        )}
      </ul>
    </nav>
  );
}

export default Navigation; 