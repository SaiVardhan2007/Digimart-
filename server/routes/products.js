// Import required modules
const express = require('express');
const Product = require('../models/Product');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Create router instance
const router = express.Router();

/**
 * GET /api/products
 * Get all products (public endpoint - no authentication required)
 * 
 * This endpoint allows anyone to browse products
 * It includes query parameters for filtering and pagination
 */
router.get('/', async (req, res) => {
    try {
        // Extract query parameters from the request
        const { 
            category, 
            minPrice, 
            maxPrice, 
            search, 
            page = 1, 
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build the filter object based on query parameters
        const filter = { status: { $in: ['approved', 'active'] } }; // Show approved and active products

        // Add category filter if specified
        if (category) {
            filter.category = category;
        }

        // Add price range filter if specified
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = parseFloat(minPrice);
            if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
        }

        // Add text search if specified
        if (search) {
            // Use regex search instead of text search for better compatibility
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        // Calculate pagination values
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // If using text search, sort by relevance (title matches first)
        if (search) {
            // Remove text score sorting as we're using regex now
        }

        // Execute the query with filters, pagination, and sorting
        const products = await Product.find(filter)
            .populate('creator', 'username') // Include creator username
            .sort(sort)
            .skip(skip)
            .limit(limitNum);

        // Get total count for pagination
        const total = await Product.countDocuments(filter);

        // Calculate pagination metadata
        const totalPages = Math.ceil(total / limitNum);
        const hasNextPage = pageNum < totalPages;
        const hasPrevPage = pageNum > 1;

        res.json({
            success: true,
            data: products,
            pagination: {
                currentPage: pageNum,
                totalPages,
                totalProducts: total,
                hasNextPage,
                hasPrevPage,
                limit: limitNum
            }
        });

    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch products',
            message: 'An error occurred while retrieving products'
        });
    }
});

/**
 * GET /api/products/:id
 * Get a specific product by ID (public endpoint)
 * 
 * This endpoint allows anyone to view product details
 * It increments the view count when accessed
 */
router.get('/:id', async (req, res) => {
    try {
        const productId = req.params.id;

        // Find the product and populate creator information
        const product = await Product.findById(productId)
            .populate('creator', 'username email');

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found',
                message: 'The requested product does not exist'
            });
        }

        // Increment view count (this is a method defined in the Product model)
        await product.incrementViews();

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch product',
            message: 'An error occurred while retrieving the product'
        });
    }
});

/**
 * POST /api/products
 * Create a new product (requires authentication and creator role)
 * 
 * This endpoint handles product uploads from the frontend
 * Only users with 'creator' or 'admin' role can create products
 */
router.post('/', authenticateToken, requireRole(['creator', 'admin']), async (req, res) => {
    try {
        // Extract product data from the request body
        const {
            title,
            description,
            price,
            category,
            tags,
            imageUrl,
            fileInfo
        } = req.body;

        // Validate required fields
        if (!title || !description || !price || !category) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                message: 'Title, description, price, and category are required'
            });
        }

        // Validate price is a positive number
        if (isNaN(price) || price < 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid price',
                message: 'Price must be a positive number'
            });
        }

        // Validate category is valid
        const validCategories = ['website', 'online_course', 'ebook'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid category',
                message: `Category must be one of: ${validCategories.join(', ')}`
            });
        }

        // Create new product object
        // The creator field is automatically set from the authenticated user
        const newProduct = new Product({
            title: title.trim(),
            description: description.trim(),
            price: parseFloat(price),
            category,
            tags: tags || [],
            imageUrl: imageUrl || '',
            fileInfo: fileInfo || {},
            creator: req.user.userId, // Set creator from authenticated user
            status: 'active' // New products are active by default
        });

        // Save the product to the database
        const savedProduct = await newProduct.save();

        // Populate creator information for the response
        await savedProduct.populate('creator', 'username email');

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: savedProduct
        });

    } catch (error) {
        console.error('Error creating product:', error);

        // Handle validation errors from Mongoose
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: errors
            });
        }

        res.status(500).json({
            success: false,
            error: 'Failed to create product',
            message: 'An error occurred while creating the product'
        });
    }
});

/**
 * PUT /api/products/:id
 * Update an existing product (requires authentication and ownership)
 * 
 * Only the product creator or admin can update a product
 */
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;
        const updateData = req.body;

        // Find the product first
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found',
                message: 'The product to update does not exist'
            });
        }

        // Check if user can update this product
        // Only creator or admin can update
        if (product.creator.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Access denied',
                message: 'You can only update your own products'
            });
        }

        // Update the product
        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            updateData,
            { 
                new: true, // Return the updated document
                runValidators: true // Run validation on update
            }
        ).populate('creator', 'username email');

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: updatedProduct
        });

    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update product',
            message: 'An error occurred while updating the product'
        });
    }
});

/**
 * DELETE /api/products/:id
 * Delete a product (requires authentication and ownership)
 * 
 * Only the product creator or admin can delete a product
 */
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const productId = req.params.id;

        // Find the product first
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found',
                message: 'The product to delete does not exist'
            });
        }

        // Check if user can delete this product
        // Only creator or admin can delete
        if (product.creator.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Access denied',
                message: 'You can only delete your own products'
            });
        }

        // Delete the product
        await Product.findByIdAndDelete(productId);

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete product',
            message: 'An error occurred while deleting the product'
        });
    }
});

/**
 * GET /api/products/creator/my-products
 * Get products created by the authenticated user
 * 
 * This endpoint requires authentication
 */
router.get('/creator/my-products', authenticateToken, async (req, res) => {
    try {
        // Find products created by the authenticated user
        const products = await Product.findByCreator(req.user.userId);

        res.json({
            success: true,
            data: products
        });

    } catch (error) {
        console.error('Error fetching user products:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch user products',
            message: 'An error occurred while retrieving your products'
        });
    }
});

/**
 * GET /api/products/search
 * Search products by text (public endpoint)
 * 
 * This endpoint provides text search functionality across product titles and descriptions
 */
router.get('/search', async (req, res) => {
    try {
        const { q: searchTerm, limit = 10 } = req.query;

        if (!searchTerm) {
            return res.status(400).json({
                success: false,
                error: 'Search term required',
                message: 'Please provide a search term'
            });
        }

        // Use regex search instead of text search
        const products = await Product.find({
            $or: [
                { title: { $regex: searchTerm, $options: 'i' } },
                { description: { $regex: searchTerm, $options: 'i' } },
                { tags: { $in: [new RegExp(searchTerm, 'i')] } }
            ],
            status: 'approved'
        }).populate('creator', 'username').limit(parseInt(limit));

        res.json({
            success: true,
            data: products,
            searchTerm
        });

    } catch (error) {
        console.error('Error searching products:', error);
        res.status(500).json({
            success: false,
            error: 'Search failed',
            message: 'An error occurred while searching products'
        });
    }
});

/**
 * GET /api/products/admin/pending
 * Get all products waiting for admin approval (admin only)
 * 
 * This endpoint is protected and only accessible to users with 'admin' role
 */
router.get('/admin/pending', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        // Find all products with 'pending' status
        const pendingProducts = await Product.find({ status: 'pending' })
            .populate('creator', 'username email')
            .sort({ createdAt: 1 }); // Oldest first

        res.json({
            success: true,
            data: pendingProducts,
            count: pendingProducts.length
        });

    } catch (error) {
        console.error('Error fetching pending products:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch pending products',
            message: 'An error occurred while retrieving pending products'
        });
    }
});

/**
 * PUT /api/products/admin/approve/:id
 * Approve a product (admin only)
 * 
 * This endpoint allows admins to approve or reject products
 * It's protected and only accessible to users with 'admin' role
 */
router.put('/admin/approve/:id', authenticateToken, requireRole('admin'), async (req, res) => {
    try {
        const productId = req.params.id;
        const { action, reason } = req.body; // action: 'approve' or 'reject', reason: optional

        // Validate action
        if (!action || !['approve', 'reject'].includes(action)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid action',
                message: 'Action must be either "approve" or "reject"'
            });
        }

        // Find the product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found',
                message: 'The product to approve/reject does not exist'
            });
        }

        // Check if product is in pending status
        if (product.status !== 'pending') {
            return res.status(400).json({
                success: false,
                error: 'Invalid product status',
                message: 'Only pending products can be approved or rejected'
            });
        }

        // Update product status based on action
        let newStatus;
        let message;

        if (action === 'approve') {
            newStatus = 'approved';
            message = 'Product approved successfully';
        } else {
            newStatus = 'rejected';
            message = 'Product rejected successfully';
        }

        // Update the product status
        const updatedProduct = await Product.findByIdAndUpdate(
            productId,
            { 
                status: newStatus,
                // Add approval metadata
                approvalInfo: {
                    approvedBy: req.user.userId,
                    approvedAt: new Date(),
                    action: action,
                    reason: reason || null
                }
            },
            { 
                new: true, // Return the updated document
                runValidators: true // Run validation on update
            }
        ).populate('creator', 'username email');

        res.json({
            success: true,
            message: message,
            data: updatedProduct
        });

    } catch (error) {
        console.error('Error approving/rejecting product:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process product approval',
            message: 'An error occurred while processing the product approval'
        });
    }
});

module.exports = router; 