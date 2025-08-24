import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { protectedAPI } from '../services/api';

function UserDashboard() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userActivity, setUserActivity] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await protectedAPI.getProfile();
        setProfileData(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.error || 'Failed to load profile');
        setLoading(false);
      }
    };

    const fetchUserActivity = async () => {
      try {
        // This would typically come from an API endpoint
        // For now, we'll create mock activity based on user data
        const mockActivity = [
          {
            icon: '✅',
            text: 'Successfully logged in',
            time: 'Just now'
          },
          {
            icon: '🔐',
            text: 'Account created',
            time: new Date(user?.createdAt).toLocaleDateString()
          }
        ];
        
        // If user has orders, add purchase activity
        if (profileData?.orders && profileData.orders.length > 0) {
          profileData.orders.slice(0, 3).forEach(order => {
            mockActivity.push({
              icon: '🛒',
              text: `Purchased ${order.items.length} item(s)`,
              time: new Date(order.createdAt).toLocaleDateString()
            });
          });
        }
        
        // If user is a creator and has products, add product activity
        if (user?.role === 'creator' && profileData?.products && profileData.products.length > 0) {
          profileData.products.slice(0, 2).forEach(product => {
            mockActivity.push({
              icon: '📦',
              text: `Uploaded product: ${product.title}`,
              time: new Date(product.createdAt).toLocaleDateString()
            });
          });
        }
        
        setUserActivity(mockActivity);
      } catch (err) {
        console.error('Failed to fetch user activity:', err);
      }
    };

    fetchProfile();
    fetchUserActivity();
  }, [user?.createdAt, user?.role, profileData]);

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>👤 User Dashboard</h1>
        <p>Welcome back, {user?.username}!</p>
      </div>

      <div className="dashboard-grid">
        {/* User Profile Section */}
        <div className="dashboard-card profile-section">
          <h2>👤 Profile Information</h2>
          <div className="profile-info">
            <div className="profile-avatar">
              <span className="avatar-emoji">
                {user?.role === 'admin' ? '👑' : 
                 user?.role === 'creator' ? '🎨' : '👤'}
              </span>
            </div>
            
            <div className="profile-details">
              <div className="profile-field">
                <label>Username:</label>
                <span>{user?.username}</span>
              </div>
              
              <div className="profile-field">
                <label>Email:</label>
                <span>{user?.email}</span>
              </div>
              
              <div className="profile-field">
                <label>Role:</label>
                <span className={`role-badge role-${user?.role}`}>
                  {user?.role}
                </span>
              </div>
              
              <div className="profile-field">
                <label>Member Since:</label>
                <span>{new Date(user?.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="dashboard-card">
          <h2>📊 Recent Activity</h2>
          <div className="activity-list">
            {userActivity.length > 0 ? (
              userActivity.map((activity, index) => (
                <div key={index} className="activity-item">
                  <span className="activity-icon">{activity.icon}</span>
                  <span className="activity-text">{activity.text}</span>
                  <span className="activity-time">{activity.time}</span>
                </div>
              ))
            ) : (
              <div className="activity-item">
                <span className="activity-icon">✅</span>
                <span className="activity-text">Successfully logged in</span>
                <span className="activity-time">Just now</span>
              </div>
            )}
          </div>
        </div>

        {/* Role-specific Features */}
        {user?.role === 'creator' && (
          <div className="dashboard-card">
            <h2>🎨 Creator Tools</h2>
            <div className="creator-tools">
              <button className="btn btn-primary">
                ➕ Create New Product
              </button>
              <button className="btn btn-secondary">
                📊 View Analytics
              </button>
              <button className="btn btn-secondary">
                💰 Earnings Dashboard
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-footer">
        <button 
          onClick={logout}
          className="btn btn-secondary"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}

export default UserDashboard; 