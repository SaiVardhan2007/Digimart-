// Import required modules
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config/config');

/**
 * Generate a JWT token for a user
 * 
 * JWT (JSON Web Token) consists of three parts:
 * 1. Header: Contains token type and algorithm
 * 2. Payload: Contains user data (claims)
 * 3. Signature: Verifies the token hasn't been tampered with
 * 
 * @param {Object} user - User object from database
 * @returns {String} JWT token
 */
const generateToken = (user) => {
    // Create the payload (claims) for the JWT
    // Only include non-sensitive user data in the token
    const payload = {
        userId: user._id,
        username: user.username,
        email: user.email,
        role: user.role
    };

    // Generate JWT token
    // jwt.sign(payload, secret, options)
    // - payload: Data to be encoded in the token
    // - secret: Secret key to sign the token (should be kept secure)
    // - options: Configuration options like expiration time
    const token = jwt.sign(payload, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn, // Token expires in 7 days (from config)
        issuer: 'digimart-api', // Who issued the token
        audience: 'digimart-users' // Who the token is for
    });

    return token;
};

/**
 * Verify and decode a JWT token
 * 
 * This function:
 * 1. Verifies the token signature using the secret key
 * 2. Checks if the token has expired
 * 3. Returns the decoded payload if valid
 * 
 * @param {String} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyToken = (token) => {
    try {
        // Verify the token and decode it
        // jwt.verify(token, secret, options)
        // - token: The JWT token to verify
        // - secret: The same secret key used to sign the token
        // - options: Verification options (optional)
        const decoded = jwt.verify(token, config.jwtSecret, {
            issuer: 'digimart-api',
            audience: 'digimart-users'
        });

        return {
            valid: true,
            payload: decoded
        };
    } catch (error) {
        // Handle different types of JWT errors
        if (error.name === 'TokenExpiredError') {
            return {
                valid: false,
                error: 'Token has expired'
            };
        } else if (error.name === 'JsonWebTokenError') {
            return {
                valid: false,
                error: 'Invalid token'
            };
        } else {
            return {
                valid: false,
                error: 'Token verification failed'
            };
        }
    }
};

/**
 * Hash a password using bcrypt
 * 
 * Bcrypt is a password hashing function that:
 * 1. Automatically generates a random salt
 * 2. Combines the password with the salt
 * 3. Applies multiple rounds of hashing (salt rounds)
 * 4. Returns the hashed password with salt included
 * 
 * @param {String} password - Plain text password
 * @returns {String} Hashed password
 */
const hashPassword = async (password) => {
    // Salt rounds determine how computationally intensive the hashing is
    // Higher number = more secure but slower
    // 10 is a good balance between security and performance
    const saltRounds = 10;
    
    // Hash the password with the specified number of salt rounds
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    return hashedPassword;
};

/**
 * Compare a plain text password with a hashed password
 * 
 * This function:
 * 1. Extracts the salt from the hashed password
 * 2. Hashes the plain text password with the same salt
 * 3. Compares the two hashes
 * 
 * @param {String} password - Plain text password to check
 * @param {String} hashedPassword - Hashed password from database
 * @returns {Boolean} True if passwords match, false otherwise
 */
const comparePassword = async (password, hashedPassword) => {
    // Compare the plain text password with the hashed password
    // bcrypt.compare automatically handles salt extraction and comparison
    const isMatch = await bcrypt.compare(password, hashedPassword);
    
    return isMatch;
};

module.exports = {
    generateToken,
    verifyToken,
    hashPassword,
    comparePassword
}; 