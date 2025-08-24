// Import mongoose
const mongoose = require('mongoose');

// Define the SubscribedEmail Schema
const subscribedEmailSchema = new mongoose.Schema({
  // Email address of the subscriber
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    unique: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email address'
    ]
  },
  
  // Subscription status
  status: {
    type: String,
    enum: {
      values: ['active', 'unsubscribed', 'pending'],
      message: 'Status must be one of: active, unsubscribed, or pending'
    },
    default: 'active'
  },
  
  // Source of subscription (e.g., homepage, newsletter signup)
  source: {
    type: String,
    default: 'homepage',
    trim: true
  },
  
  // Optional notes about the subscriber
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  // Add timestamps to automatically track creation and update times
  timestamps: true
});

// Create indexes for better query performance
subscribedEmailSchema.index({ email: 1 });
subscribedEmailSchema.index({ status: 1 });
subscribedEmailSchema.index({ createdAt: -1 });

// Virtual for email display
subscribedEmailSchema.virtual('emailDisplay').get(function() {
  return this.email;
});

// Virtual for subscription status display
subscribedEmailSchema.virtual('statusDisplay').get(function() {
  const statusMap = {
    'active': '✅ Active',
    'unsubscribed': '❌ Unsubscribed',
    'pending': '⏳ Pending'
  };
  return statusMap[this.status] || this.status;
});

// Static method to find active subscribers
subscribedEmailSchema.statics.findActive = function() {
  return this.find({ status: 'active' }).sort({ createdAt: -1 });
};

// Static method to find subscribers by source
subscribedEmailSchema.statics.findBySource = function(source) {
  return this.find({ source }).sort({ createdAt: -1 });
};

// Method to unsubscribe
subscribedEmailSchema.methods.unsubscribe = function() {
  this.status = 'unsubscribed';
  return this.save();
};

// Method to resubscribe
subscribedEmailSchema.methods.resubscribe = function() {
  this.status = 'active';
  return this.save();
};

// Pre-save middleware to ensure email is lowercase
subscribedEmailSchema.pre('save', function(next) {
  if (this.email) {
    this.email = this.email.toLowerCase();
  }
  next();
});

// Create and export the SubscribedEmail model
const SubscribedEmail = mongoose.model('SubscribedEmail', subscribedEmailSchema);

module.exports = SubscribedEmail;
