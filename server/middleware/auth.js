// Import required modules
const { verifyToken } = require('../utils/auth');

/**
 * Middleware to authenticate users using JWT tokens
 * 
 * This middleware:
 * 1. Extracts the JWT token from the Authorization header
 * 2. Verifies the token is valid and not expired
 * 3. Adds the user information to the request object
 * 4. Allows the request to continue if authentication is successful
 * 
 * Usage: app.get('/protected-route', authenticateToken, (req, res) => { ... })
 */
const authenticateToken = (req, res, next) => {
    // Get the authorization header from the request
    // Format: "Bearer <token>"
    const authHeader = req.headers['authorization'];
    
    // Extract the token from the authorization header
    // If no authorization header, token will be undefined
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Access token is required',
            message: 'Please provide a valid JWT token in the Authorization header'
        });
    }

    // Verify the token
    const tokenResult = verifyToken(token);

    // Check if token is valid
    if (!tokenResult.valid) {
        return res.status(401).json({
            success: false,
            error: 'Invalid or expired token',
            message: tokenResult.error
        });
    }

    // Token is valid, add user information to request object
    // This makes the user data available in subsequent middleware and route handlers
    req.user = tokenResult.payload;
    
    // Continue to the next middleware or route handler
    next();
};

/**
 * Middleware to check if user has required role
 * 
 * This middleware should be used AFTER authenticateToken middleware
 * It checks if the authenticated user has the required role to access the route
 * 
 * Usage: app.get('/admin-route', authenticateToken, requireRole('admin'), (req, res) => { ... })
 * 
 * @param {String|Array} requiredRole - Role(s) required to access the route
 * @returns {Function} Middleware function
 */
const requireRole = (requiredRole) => {
    return (req, res, next) => {
        // Check if user information exists (should be set by authenticateToken)
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Authentication required',
                message: 'User must be authenticated to access this resource'
            });
        }

        // Convert single role to array for easier handling
        const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

        // Check if user has any of the required roles
        if (!requiredRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                error: 'Insufficient permissions',
                message: `Access denied. Required role(s): ${requiredRoles.join(', ')}. Your role: ${req.user.role}`
            });
        }

        // User has required role, continue
        next();
    };
};

/**
 * Middleware to check if user is admin
 * Convenience middleware for admin-only routes
 * 
 * Usage: app.get('/admin-route', authenticateToken, requireAdmin, (req, res) => { ... })
 */
const requireAdmin = requireRole('admin');

/**
 * Middleware to check if user is creator or admin
 * Convenience middleware for creator/admin routes
 * 
 * Usage: app.get('/creator-route', authenticateToken, requireCreatorOrAdmin, (req, res) => { ... })
 */
const requireCreatorOrAdmin = requireRole(['creator', 'admin']);

module.exports = {
    authenticateToken,
    requireRole,
    requireAdmin,
    requireCreatorOrAdmin
}; 