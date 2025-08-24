// Import mongoose
const mongoose = require('mongoose');

// Define the Order Schema
const orderSchema = new mongoose.Schema({
    // Customer reference - links the order to a User who made the purchase
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Customer is required']
    },
    
    // Order items - array of products with quantity and price
    items: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: [true, 'Product is required']
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [1, 'Quantity must be at least 1']
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative']
        },
        title: {
            type: String,
            required: [true, 'Product title is required']
        },
        category: {
            type: String,
            required: [true, 'Product category is required']
        }
    }],
    
    // Order total - calculated from items
    total: {
        type: Number,
        required: [true, 'Order total is required'],
        min: [0, 'Total cannot be negative']
    },
    
    // Order status - tracks the order lifecycle
    status: {
        type: String,
        enum: {
            values: ['pending', 'processing', 'completed', 'cancelled', 'failed'],
            message: 'Status must be one of: pending, processing, completed, cancelled, or failed'
        },
        default: 'pending'
    },
    
    // Payment information
    payment: {
        stripePaymentIntentId: {
            type: String,
            required: [true, 'Stripe payment intent ID is required']
        },
        stripeCustomerId: {
            type: String
        },
        paymentMethod: {
            type: String,
            default: 'card'
        },
        paid: {
            type: Boolean,
            default: false
        },
        paidAt: {
            type: Date
        }
    },
    
    // Shipping/Billing information (for digital products, this might be minimal)
    customerInfo: {
        email: {
            type: String,
            required: [true, 'Customer email is required'],
            trim: true,
            lowercase: true
        },
        name: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true
        }
    },
    
    // Order notes (optional)
    notes: {
        type: String,
        trim: true,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    
    // Digital delivery information
    delivery: {
        method: {
            type: String,
            default: 'digital_download',
            enum: ['digital_download', 'email', 'link']
        },
        delivered: {
            type: Boolean,
            default: false
        },
        deliveredAt: {
            type: Date
        },
        downloadLinks: [{
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product'
            },
            url: {
                type: String,
                trim: true
            },
            expiresAt: {
                type: Date
            }
        }]
    }
}, {
    // Add timestamps to automatically track creation and update times
    timestamps: true
});

// Create indexes for better query performance
orderSchema.index({ customer: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.stripePaymentIntentId': 1 });
orderSchema.index({ createdAt: -1 });

// Virtual for order summary
orderSchema.virtual('itemCount').get(function() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for order status display
orderSchema.virtual('statusDisplay').get(function() {
    const statusMap = {
        'pending': '⏳ Pending',
        'processing': '⚙️ Processing',
        'completed': '✅ Completed',
        'cancelled': '❌ Cancelled',
        'failed': '💥 Failed'
    };
    return statusMap[this.status] || this.status;
});

// Method to calculate order total
orderSchema.methods.calculateTotal = function() {
    this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    return this.total;
};

// Method to mark order as paid
orderSchema.methods.markAsPaid = function(paymentIntentId) {
    this.payment.paid = true;
    this.payment.paidAt = new Date();
    this.status = 'processing';
    return this.save();
};

// Method to mark order as completed
orderSchema.methods.markAsCompleted = function() {
    this.status = 'completed';
    this.delivery.delivered = true;
    this.delivery.deliveredAt = new Date();
    return this.save();
};

// Static method to find orders by customer
orderSchema.statics.findByCustomer = function(customerId) {
    return this.find({ customer: customerId })
        .populate('items.product', 'title category imageUrl')
        .sort({ createdAt: -1 });
};

// Static method to find orders by status
orderSchema.statics.findByStatus = function(status) {
    return this.find({ status })
        .populate('customer', 'username email')
        .populate('items.product', 'title category')
        .sort({ createdAt: -1 });
};

// Pre-save middleware to calculate total
orderSchema.pre('save', function(next) {
    if (this.items && this.items.length > 0) {
        this.calculateTotal();
    }
    next();
});

// Create and export the Order model
const Order = mongoose.model('Order', orderSchema);

module.exports = Order; 