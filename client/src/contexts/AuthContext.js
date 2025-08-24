import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

// Create the authentication context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated
  const isAuthenticated = !!token && !!user;

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          // Verify token and get user info
          const response = await authAPI.getCurrentUser(token);
          setUser(response.data.user);
        } catch (error) {
          // Token is invalid, clear it
          console.error('Token validation failed:', error);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Login function
  const login = async (email, password) => {
    try {
      const response = await authAPI.login(email, password);
      
      if (response.success) {
        const { user: userData, token: authToken } = response.data;
        
        // Store token in localStorage
        localStorage.setItem('token', authToken);
        
        // Update state
        setToken(authToken);
        setUser(userData);
        
        return { success: true };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.error || 'Login failed' 
      };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      
      if (response.success) {
        const { user: newUser, token: authToken } = response.data;
        
        // Store token in localStorage
        localStorage.setItem('token', authToken);
        
        // Update state
        setToken(authToken);
        setUser(newUser);
        
        return { success: true };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.error || 'Registration failed',
        details: error.details
      };
    }
  };

  // Logout function
  const logout = () => {
    // Clear token from localStorage
    localStorage.removeItem('token');
    
    // Clear state
    setToken(null);
    setUser(null);
  };

  // Update user function
  const updateUser = (userData) => {
    setUser(userData);
  };

  // Context value
  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 