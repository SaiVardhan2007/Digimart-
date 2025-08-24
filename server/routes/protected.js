// Import required modules
const express = require('express');
const { authenticateToken, requireRole, requireAdmin } = require('../middleware/auth');

// Create router instance
const router = express.Router();

/**
 * GET /api/protected/profile
 * Get user profile (requires authentication)
 * 
 * This route demonstrates basic authentication
 * Any logged-in user can access this route
 */
router.get('/profile', authenticateToken, (req, res) => {
    // req.user contains the decoded JWT payload
    res.json({
        success: true,
        message: 'Access granted to protected profile route',
        data: {
            user: req.user,
            message: 'This is your profile information'
        }
    });
});

/**
 * GET /api/protected/admin
 * Admin-only route
 * 
 * This route demonstrates role-based authorization
 * Only users with 'admin' role can access this route
 */
router.get('/admin', authenticateToken, requireAdmin, (req, res) => {
    res.json({
        success: true,
        message: 'Access granted to admin route',
        data: {
            user: req.user,
            message: 'Welcome to the admin panel!',
            adminFeatures: [
                'User management',
                'System settings',
                'Analytics dashboard'
            ]
        }
    });
});

/**
 * GET /api/protected/creator
 * Creator-only route
 * 
 * This route demonstrates role-based authorization
 * Only users with 'creator' or 'admin' role can access this route
 */
router.get('/creator', authenticateToken, requireRole(['creator', 'admin']), (req, res) => {
    res.json({
        success: true,
        message: 'Access granted to creator route',
        data: {
            user: req.user,
            message: 'Welcome to the creator dashboard!',
            creatorFeatures: [
                'Content creation',
                'Product management',
                'Analytics'
            ]
        }
    });
});

/**
 * GET /api/protected/customer
 * Customer-only route
 * 
 * This route demonstrates role-based authorization
 * Only users with 'customer' role can access this route
 */
router.get('/customer', authenticateToken, requireRole('customer'), (req, res) => {
    res.json({
        success: true,
        message: 'Access granted to customer route',
        data: {
            user: req.user,
            message: 'Welcome to the customer dashboard!',
            customerFeatures: [
                'Browse products',
                'Place orders',
                'View order history'
            ]
        }
    });
});

/**
 * GET /api/protected/test-auth
 * Test authentication route
 * 
 * This route is useful for testing if authentication is working
 */
router.get('/test-auth', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Authentication is working!',
        data: {
            authenticated: true,
            user: req.user,
            timestamp: new Date().toISOString()
        }
    });
});

module.exports = router; 