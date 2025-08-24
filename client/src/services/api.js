import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear it
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API functions
export const authAPI = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get current user
  getCurrentUser: async (token) => {
    try {
      const response = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Logout user
  logout: async () => {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// User API functions
export const userAPI = {
  // Get all users
  getAllUsers: async () => {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get user by ID
  getUserById: async (id) => {
    try {
      const response = await api.get(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Create new user
  createUser: async (userData) => {
    try {
      const response = await api.post('/users', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Update user
  updateUser: async (id, userData) => {
    try {
      const response = await api.put(`/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Delete user
  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Protected routes API
export const protectedAPI = {
  // Get user profile
  getProfile: async () => {
    try {
      const response = await api.get('/protected/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Test authentication
  testAuth: async () => {
    try {
      const response = await api.get('/protected/test-auth');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Health check function
export const healthCheck = async () => {
  try {
    const response = await axios.get('http://localhost:5000/health');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Product API functions
export const productAPI = {
  // Get all products
  getAllProducts: async (params = {}) => {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Get a specific product
  getProduct: async (id) => {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Create a new product
  createProduct: async (productData) => {
    try {
      const response = await api.post('/products', productData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Update a product
  updateProduct: async (id, updateData) => {
    try {
      const response = await api.put(`/products/${id}`, updateData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Delete a product
  deleteProduct: async (id) => {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Get user's products
  getUserProducts: async () => {
    try {
      const response = await api.get('/products/creator/my-products');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Search products
  searchProducts: async (searchTerm, limit = 10) => {
    try {
      const response = await api.get('/products/search', { 
        params: { q: searchTerm, limit } 
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Admin: Get pending products for approval
  getPendingProducts: async () => {
    try {
      const response = await api.get('/products/admin/pending');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Admin: Approve or reject a product
  approveProduct: async (id, action, reason = '') => {
    try {
      const response = await api.put(`/products/admin/approve/${id}`, {
        action,
        reason
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Cart API functions
export const cartAPI = {
  // Get user's cart
  getCart: async () => {
    try {
      const response = await api.get('/cart');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Add item to cart
  addToCart: async (productId, quantity = 1) => {
    try {
      const response = await api.post('/cart/add', { productId, quantity });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Update cart item quantity
  updateCartItem: async (productId, quantity) => {
    try {
      const response = await api.put('/cart/update', { productId, quantity });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Remove item from cart
  removeFromCart: async (productId) => {
    try {
      const response = await api.delete(`/cart/remove/${productId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Clear entire cart
  clearCart: async () => {
    try {
      const response = await api.delete('/cart/clear');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Order API functions
export const orderAPI = {
  // Create payment intent
  createPaymentIntent: async (items, customerInfo) => {
    try {
      const response = await api.post('/orders/create-payment-intent', {
        items,
        customerInfo
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Confirm payment
  confirmPayment: async (orderId, paymentIntentId) => {
    try {
      const response = await api.post('/orders/confirm-payment', {
        orderId,
        paymentIntentId
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Get user's orders
  getUserOrders: async () => {
    try {
      const response = await api.get('/orders');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Get specific order
  getOrder: async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Mark order as completed
  completeOrder: async (orderId) => {
    try {
      const response = await api.post(`/orders/${orderId}/complete`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Get all orders (admin only)
  getAllOrders: async () => {
    try {
      const response = await api.get('/orders/all');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Subscription API functions
export const subscriptionAPI = {
  // Get all subscriptions (admin only)
  getAllSubscriptions: async () => {
    try {
      const response = await api.get('/subscriptions');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Get subscription statistics (admin only)
  getSubscriptionStats: async () => {
    try {
      const response = await api.get('/subscriptions/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Update subscription status (admin only)
  updateSubscriptionStatus: async (subscriptionId, status, notes) => {
    try {
      const response = await api.put(`/subscriptions/${subscriptionId}/status`, {
        status,
        notes
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  
  // Delete subscription (admin only)
  deleteSubscription: async (subscriptionId) => {
    try {
      const response = await api.delete(`/subscriptions/${subscriptionId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default api; 