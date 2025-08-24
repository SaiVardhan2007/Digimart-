// Import mongoose
const mongoose = require('mongoose');

// Define the User Schema
const userSchema = new mongoose.Schema({
    // Username field - required, unique, and trimmed
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long'],
        maxlength: [30, 'Username cannot exceed 30 characters']
    },
    
    // Email field - required, unique, and must be a valid email format
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please enter a valid email address'
        ]
    },
    
    // Password field - required and minimum length
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long']
    },
    
    // Role field - can be 'customer', 'creator', or 'admin'
    role: {
        type: String,
        required: [true, 'Role is required'],
        enum: {
            values: ['customer', 'creator', 'admin'],
            message: 'Role must be either customer, creator, or admin'
        },
        default: 'customer' // Default role for new users
    }
}, {
    // Add timestamps to automatically track creation and update times
    timestamps: true
});

// Create indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

// Virtual for getting user's display name (can be customized later)
userSchema.virtual('displayName').get(function() {
    return this.username;
});

// Method to get user info without sensitive data
userSchema.methods.toJSON = function() {
    const userObject = this.toObject();
    delete userObject.password; // Remove password from JSON response
    return userObject;
};

// Static method to find user by email
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Static method to find user by username
userSchema.statics.findByUsername = function(username) {
    return this.findOne({ username: username });
};

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User; 