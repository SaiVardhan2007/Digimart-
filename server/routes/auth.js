const express = require('express');
const User = require('../models/User');
const { generateToken, hashPassword, comparePassword } = require('../utils/auth');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// POST /api/auth/register - Register a new user
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, role } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ success: false, message: 'Username, email, and password are required.' });
        }

        const existingUser = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'A user with this email or username already exists.' });
        }

        const hashedPassword = await hashPassword(password);
        const newUser = new User({
            username,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: role || 'customer' // Default role is 'customer'
        });

        const savedUser = await newUser.save();
        const token = generateToken(savedUser);

        res.status(201).json({
            success: true,
            message: 'User registered successfully!',
            user: savedUser, // The password is removed by the User model's toJSON method
            token
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
});

// POST /api/auth/login - Login an existing user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }

        const isPasswordValid = await comparePassword(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Invalid credentials.' });
        }

        const token = generateToken(user);

        res.json({
            success: true,
            message: 'Login successful!',
            user: user,
            token
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
});

// GET /api/auth/me - Get current user's information
router.get('/me', authenticateToken, async (req, res) => {
    try {
        // req.user is added by the authenticateToken middleware
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.json({ success: true, user });

    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({ success: false, message: 'Failed to get user information.' });
    }
});

module.exports = router;