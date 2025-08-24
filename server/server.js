const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session'); // Import express-session
require('dotenv').config();

// --- Route Imports ---
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
// ... other routes

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Session Middleware (CRUCIAL FOR THE CART) ---
app.use(session({
    secret: process.env.SESSION_SECRET || 'a-secure-default-secret', // Use an environment variable for this!
    resave: false,
    saveUninitialized: true,
    cookie: { secure: process.env.NODE_ENV === 'production' } // Use secure cookies in production
}));


// --- MongoDB Connection ---
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/digimart';

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('✅ Successfully connected to MongoDB!');
})
.catch((error) => {
    console.error('❌ Error connecting to MongoDB:', error.message);
    process.exit(1);
});

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
// ... other routes

// --- Basic & Health Routes ---
app.get('/', (req, res) => {
    res.json({
        message: '🎉 Welcome to the Digimart API!',
        status: 'Server is running.'
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
});


// --- Server Startup ---
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});