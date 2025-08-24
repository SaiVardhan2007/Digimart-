// Configuration file for the server
// You can override these values using environment variables

module.exports = {
    // Server configuration
    port: process.env.PORT || 5000,
    
    // MongoDB configuration
    mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/digimart',
    
    // JWT configuration
    jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    
    // Environment
    nodeEnv: process.env.NODE_ENV || 'development',
    
    // CORS configuration
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000'
}; 