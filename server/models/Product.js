// Import mongoose
const mongoose = require('mongoose');

// Define the Product Schema
const productSchema = new mongoose.Schema({
    // Product title - required, trimmed, and has length constraints
    title: {
        type: String,
        required: [true, 'Product title is required'],
        trim: true,
        minlength: [5, 'Product title must be at least 5 characters long'],
        maxlength: [100, 'Product title cannot exceed 100 characters']
    },
    
    // Product description - required and has length constraints
    description: {
        type: String,
        required: [true, 'Product description is required'],
        trim: true,
        minlength: [20, 'Product description must be at least 20 characters long'],
        maxlength: [1000, 'Product description cannot exceed 1000 characters']
    },
    
    // Product price - required, must be a positive number
    price: {
        type: Number,
        required: [true, 'Product price is required'],
        min: [0, 'Product price cannot be negative'],
        max: [99999.99, 'Product price cannot exceed $99,999.99']
    },
    
    // Product category - must be one of the predefined categories
    category: {
        type: String,
        required: [true, 'Product category is required'],
        enum: {
            values: ['website', 'online_course', 'ebook'],
            message: 'Category must be either website, online_course, or ebook'
        }
    },
    
    // Creator reference - links the product to a User who created it
    // This creates a relationship between Product and User models
    creator: {
        type: mongoose.Schema.Types.ObjectId, // References the User model's _id field
        ref: 'User', // Specifies which model this field references
        required: [true, 'Product creator is required']
    },
    
    // Product status - whether the product is active/available for purchase
    status: {
        type: String,
        enum: {
            values: ['pending', 'approved', 'rejected', 'active', 'inactive', 'draft'],
            message: 'Status must be one of: pending, approved, rejected, active, inactive, or draft'
        },
        default: 'pending' // New products require admin approval by default
    },
    
    // Product tags - array of strings for better searchability
    tags: [{
        type: String,
        trim: true,
        maxlength: [20, 'Each tag cannot exceed 20 characters']
    }],
    
    // Product image/thumbnail URL (optional)
    imageUrl: {
        type: String,
        trim: true,
        validate: {
            validator: function(v) {
                // Basic URL validation - checks if it's a valid URL format
                return !v || /^https?:\/\/.+/.test(v);
            },
            message: 'Image URL must be a valid HTTP/HTTPS URL'
        }
    },
    
    // Product file information (for digital downloads)
    fileInfo: {
        fileName: {
            type: String,
            trim: true
        },
        fileSize: {
            type: Number, // File size in bytes
            min: [0, 'File size cannot be negative']
        },
        downloadUrl: {
            type: String,
            trim: true,
            validate: {
                validator: function(v) {
                    return !v || /^https?:\/\/.+/.test(v);
                },
                message: 'Download URL must be a valid HTTP/HTTPS URL'
            }
        }
    },
    
    // Product statistics
    stats: {
        views: {
            type: Number,
            default: 0,
            min: [0, 'Views cannot be negative']
        },
        downloads: {
            type: Number,
            default: 0,
            min: [0, 'Downloads cannot be negative']
        },
        rating: {
            type: Number,
            default: 0,
            min: [0, 'Rating cannot be negative'],
            max: [5, 'Rating cannot exceed 5']
        },
        reviewCount: {
            type: Number,
            default: 0,
            min: [0, 'Review count cannot be negative']
        }
    },
    
    // Approval information (for admin approval process)
    approvalInfo: {
        approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        approvedAt: {
            type: Date
        },
        action: {
            type: String,
            enum: ['approve', 'reject']
        },
        reason: {
            type: String,
            trim: true,
            maxlength: [500, 'Reason cannot exceed 500 characters']
        }
    }
}, {
    // Add timestamps to automatically track creation and update times
    timestamps: true
});

// Create indexes for better query performance
// Index on creator for fast queries when finding products by creator
productSchema.index({ creator: 1 });

// Index on category for fast filtering by category
productSchema.index({ category: 1 });

// Index on status for fast queries of active products
productSchema.index({ status: 1 });

// Compound index for price range queries
productSchema.index({ price: 1, status: 1 });

// Index for search functionality across title and description
productSchema.index({ title: 1 });
productSchema.index({ description: 1 });
productSchema.index({ tags: 1 });

// Virtual for getting product's display price
productSchema.virtual('displayPrice').get(function() {
    return `$${this.price.toFixed(2)}`;
});

// Virtual for getting product's creator username (populated)
productSchema.virtual('creatorName').get(function() {
    return this.creator?.username || 'Unknown Creator';
});

// Method to increment view count
productSchema.methods.incrementViews = function() {
    this.stats.views += 1;
    return this.save();
};

// Method to increment download count
productSchema.methods.incrementDownloads = function() {
    this.stats.downloads += 1;
    return this.save();
};

// Method to update rating
productSchema.methods.updateRating = function(newRating, reviewCount) {
    this.stats.rating = newRating;
    this.stats.reviewCount = reviewCount;
    return this.save();
};

// Static method to find products by creator
productSchema.statics.findByCreator = function(creatorId) {
    return this.find({ creator: creatorId }).populate('creator', 'username email');
};

// Static method to find active products
productSchema.statics.findActive = function() {
    return this.find({ status: 'active' }).populate('creator', 'username');
};

// Static method to search products by text
productSchema.statics.searchByText = function(searchTerm) {
    return this.find({
        $or: [
            { title: { $regex: searchTerm, $options: 'i' } },
            { description: { $regex: searchTerm, $options: 'i' } },
            { tags: { $in: [new RegExp(searchTerm, 'i')] } }
        ],
        status: 'approved'
    }).populate('creator', 'username');
};

// Pre-save middleware to ensure price is rounded to 2 decimal places
productSchema.pre('save', function(next) {
    if (this.price) {
        this.price = Math.round(this.price * 100) / 100; // Round to 2 decimal places
    }
    next();
});

// Create and export the Product model
const Product = mongoose.model('Product', productSchema);

module.exports = Product; 