import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI, productAPI, orderAPI, subscriptionAPI } from '../services/api';

function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalRevenue: 0
  });
  const [pendingProducts, setPendingProducts] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [approvalLoading, setApprovalLoading] = useState(null);
  const [adminActivity, setAdminActivity] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch users data
        const usersResponse = await userAPI.getAllUsers();
        setUsers(usersResponse.data || []);

        // Calculate stats
        const totalUsers = usersResponse.data?.length || 0;
        
        // Fetch products for accurate count
        const productsResponse = await productAPI.getAllProducts();
        const totalProducts = productsResponse.data?.length || 0;
        
        // Fetch orders for revenue calculation
        const ordersResponse = await orderAPI.getAllOrders();
        const totalRevenue = ordersResponse.data?.reduce((sum, order) => sum + order.total, 0) || 0;

        setStats({
          totalUsers,
          totalProducts,
          totalRevenue
        });

        setLoading(false);
      } catch (err) {
        setError(err.error || 'Failed to load admin data');
        setLoading(false);
      }
    };

    const fetchPendingData = async () => {
      try {
        await fetchPendingProducts();
      } catch (err) {
        console.error('Failed to fetch pending products:', err);
      }
    };

    const fetchAdminActivity = async () => {
      try {
        // This would typically come from an API endpoint
        // For now, we'll create mock activity based on admin actions
        const mockActivity = [
          {
            icon: '🔐',
            text: `Admin login: ${user?.username}`,
            time: 'Just now'
          }
        ];
        
        // Add activity based on recent actions
        if (pendingProducts.length > 0) {
          mockActivity.push({
            icon: '📦',
            text: `${pendingProducts.length} products waiting for approval`,
            time: 'Recently'
          });
        }
        
        if (stats.totalUsers > 0) {
          mockActivity.push({
            icon: '👥',
            text: `Total users: ${stats.totalUsers}`,
            time: 'Updated'
          });
        }
        
        if (stats.totalRevenue > 0) {
          mockActivity.push({
            icon: '💰',
            text: `Total revenue: $${stats.totalRevenue.toLocaleString()}`,
            time: 'Updated'
          });
        }
        
        setAdminActivity(mockActivity);
      } catch (err) {
        console.error('Failed to fetch admin activity:', err);
      }
    };

    fetchData();
    fetchPendingData();
    fetchAdminActivity();
    fetchSubscriptions();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await userAPI.deleteUser(userId);
        // Refresh users list
        const response = await userAPI.getAllUsers();
        setUsers(response.data || []);
      } catch (err) {
        setError(err.error || 'Failed to delete user');
      }
    }
  };

  // Fetch pending products for approval
  const fetchPendingProducts = async () => {
    try {
      const response = await productAPI.getPendingProducts();
      setPendingProducts(response.data || []);
      setPendingLoading(false);
    } catch (err) {
      setError(err.error || 'Failed to load pending products');
      setPendingLoading(false);
    }
  };

  // Handle product approval
  const handleProductApproval = async (productId, action, reason = '') => {
    try {
      setApprovalLoading(productId);
      await productAPI.approveProduct(productId, action, reason);
      
      // Refresh pending products list
      await fetchPendingProducts();
      
      // Show success message
      alert(`Product ${action === 'approve' ? 'approved' : 'rejected'} successfully!`);
    } catch (err) {
      setError(err.error || `Failed to ${action} product`);
    } finally {
      setApprovalLoading(null);
    }
  };

  // Handle manage products action
  const handleManageProducts = () => {
    // Scroll to product approval section
    const productSection = document.querySelector('.admin-section');
    if (productSection) {
      productSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle generate report action
  const handleGenerateReport = () => {
    const reportData = {
      totalUsers: stats.totalUsers,
      totalProducts: stats.totalProducts,
      totalRevenue: stats.totalRevenue,
      pendingProducts: pendingProducts.length,
      generatedAt: new Date().toISOString()
    };
    
    const reportBlob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: 'application/json'
    });
    
    const reportUrl = URL.createObjectURL(reportBlob);
    const link = document.createElement('a');
    link.href = reportUrl;
    link.download = `digimart-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(reportUrl);
    
    alert('Report generated and downloaded successfully!');
  };

  // Fetch subscriptions
  const fetchSubscriptions = async () => {
    try {
      setSubscriptionsLoading(true);
      const response = await subscriptionAPI.getAllSubscriptions();
      setSubscriptions(response.data || []);
    } catch (err) {
      setError(err.error || 'Failed to load subscriptions');
    } finally {
      setSubscriptionsLoading(false);
    }
  };

  // Handle subscription status update
  const handleUpdateSubscriptionStatus = async (subscriptionId, status) => {
    try {
      await subscriptionAPI.updateSubscriptionStatus(subscriptionId, status);
      await fetchSubscriptions(); // Refresh the list
      alert(`Subscription ${status === 'active' ? 'activated' : 'unsubscribed'} successfully!`);
    } catch (err) {
      setError(err.error || `Failed to update subscription status`);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading admin dashboard...</p>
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
      <div className="admin-header">
        <h1>⚙️ Admin Dashboard</h1>
        <p>Welcome, Administrator {user?.username}!</p>
      </div>

      {/* Statistics Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>Total Users</h3>
            <p className="stat-number">{stats.totalUsers}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>Total Products</h3>
            <p className="stat-number">{stats.totalProducts}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <p className="stat-number">${stats.totalRevenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="admin-actions">
        <h2>🚀 Quick Actions</h2>
        <div className="action-buttons">
          <button className="btn btn-primary" onClick={handleManageProducts}>
            📦 Manage Products
          </button>
          <button className="btn btn-secondary" onClick={handleGenerateReport}>
            📊 Generate Reports
          </button>
        </div>
      </div>

      {/* User Management */}
      <div className="admin-section">
        <div className="section-header">
          <h2>👥 User Management</h2>
          <button className="btn btn-primary btn-sm">
            ➕ Add User
          </button>
        </div>

        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((userItem) => (
                <tr key={userItem._id}>
                  <td className="user-info">
                    <span className="user-avatar">
                      {userItem.role === 'admin' ? '👑' : 
                       userItem.role === 'creator' ? '🎨' : '👤'}
                    </span>
                    <span className="username">{userItem.username}</span>
                  </td>
                  <td>{userItem.email}</td>
                  <td>
                    <span className={`role-badge role-${userItem.role}`}>
                      {userItem.role}
                    </span>
                  </td>
                  <td>{new Date(userItem.createdAt).toLocaleDateString()}</td>
                  <td className="user-actions">
                    <button className="btn btn-secondary btn-sm">
                      ✏️ Edit
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteUser(userItem._id)}
                      disabled={userItem._id === user?._id}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Approval */}
      <div className="admin-section">
        <div className="section-header">
          <h2>⏳ Product Approval Queue</h2>
          <button 
            className="btn btn-primary btn-sm"
            onClick={fetchPendingProducts}
            disabled={pendingLoading}
          >
            🔄 Refresh
          </button>
        </div>

        {pendingLoading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading pending products...</p>
          </div>
        ) : pendingProducts.length === 0 ? (
          <div className="empty-state">
            <p>🎉 No products waiting for approval!</p>
            <p>All products have been reviewed.</p>
          </div>
        ) : (
          <div className="pending-products-container">
            {pendingProducts.map((product) => (
              <div key={product._id} className="pending-product-card">
                <div className="product-info">
                  <h4>{product.title}</h4>
                  <p className="product-description">{product.description}</p>
                  <div className="product-meta">
                    <span className="product-category">{product.category}</span>
                    <span className="product-price">${product.price}</span>
                    <span className="product-creator">by {product.creator?.username}</span>
                  </div>
                  <div className="product-tags">
                    {product.tags?.map((tag, index) => (
                      <span key={index} className="tag">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="product-actions">
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => handleProductApproval(product._id, 'approve')}
                    disabled={approvalLoading === product._id}
                  >
                    {approvalLoading === product._id ? '⏳' : '✅'} Approve
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      const reason = prompt('Please provide a reason for rejection (optional):');
                      if (reason !== null) {
                        handleProductApproval(product._id, 'reject', reason);
                      }
                    }}
                    disabled={approvalLoading === product._id}
                  >
                    {approvalLoading === product._id ? '⏳' : '❌'} Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Email Subscriptions */}
      <div className="admin-section">
        <div className="section-header">
          <h2>📬 Email Subscriptions</h2>
          <button 
            className="btn btn-primary btn-sm"
            onClick={fetchSubscriptions}
            disabled={subscriptionsLoading}
          >
            🔄 Refresh
          </button>
        </div>

        {subscriptionsLoading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading subscriptions...</p>
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="empty-state">
            <p>📭 No email subscriptions found!</p>
            <p>Subscribers will appear here when they sign up.</p>
          </div>
        ) : (
          <div className="subscriptions-container">
            <table className="subscriptions-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Source</th>
                  <th>Subscribed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((subscription) => (
                  <tr key={subscription._id}>
                    <td>{subscription.email}</td>
                    <td>
                      <span className={`status-badge status-${subscription.status}`}>
                        {subscription.status}
                      </span>
                    </td>
                    <td>{subscription.source}</td>
                    <td>{new Date(subscription.createdAt).toLocaleDateString()}</td>
                    <td className="subscription-actions">
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleUpdateSubscriptionStatus(subscription._id, 'active')}
                        disabled={subscription.status === 'active'}
                      >
                        ✅ Activate
                      </button>
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleUpdateSubscriptionStatus(subscription._id, 'unsubscribed')}
                        disabled={subscription.status === 'unsubscribed'}
                      >
                        ❌ Unsubscribe
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="admin-section">
        <h2>📊 Recent System Activity</h2>
        <div className="activity-list">
          {adminActivity.length > 0 ? (
            adminActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <span className="activity-icon">{activity.icon}</span>
                <span className="activity-text">{activity.text}</span>
                <span className="activity-time">{activity.time}</span>
              </div>
            ))
          ) : (
            <div className="activity-item">
              <span className="activity-icon">🔐</span>
              <span className="activity-text">Admin login: {user?.username}</span>
              <span className="activity-time">Just now</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard; 