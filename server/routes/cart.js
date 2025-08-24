// Import required modules
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const Product = require('../models/Product');

// Create router instance
const router = express.Router();

/**
 * GET /api/cart
 * Get the user's shopping cart (requires authentication)
 * 
 * This endpoint returns the current cart items for the authenticated user
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        // For now, we'll use a simple in-memory cart structure
        // In a production app, you might want to store cart data in the database
        // or use Redis for better performance
        
        // Get cart from session or create empty cart
        const cart = req.session?.cart || [];
        
        // If cart has items, populate product details
        if (cart.length > 0) {
            const populatedCart = await Promise.all(
                cart.map(async (cartItem) => {
                    try {
                        const product = await Product.findById(cartItem.productId)
                            .select('title price category imageUrl')
                            .populate('creator', 'username');
                        
                        if (product && product.status === 'approved') {
                            return {
                                productId: cartItem.productId,
                                quantity: cartItem.quantity,
                                product: product,
                                total: product.price * cartItem.quantity
                            };
                        } else {
                            // Product no longer available or not approved
                            return null;
                        }
                    } catch (error) {
                        console.error('Error populating product:', error);
                        return null;
                    }
                })
            );
            
            // Filter out null items (unavailable products)
            const validCartItems = populatedCart.filter(item => item !== null);
            
            // Calculate cart total
            const cartTotal = validCartItems.reduce((sum, item) => sum + item.total, 0);
            
            res.json({
                success: true,
                data: {
                    items: validCartItems,
                    total: cartTotal,
                    itemCount: validCartItems.length
                }
            });
        } else {
            res.json({
                success: true,
                data: {
                    items: [],
                    total: 0,
                    itemCount: 0
                }
            });
        }
        
    } catch (error) {
        console.error('Error fetching cart:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch cart',
            message: 'An error occurred while retrieving your cart'
        });
    }
});

/**
 * POST /api/cart/add
 * Add a product to the shopping cart (requires authentication)
 * 
 * This endpoint adds a product to the user's cart
 */
router.post('/add', authenticateToken, async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;
        
        // Validate input
        if (!productId) {
            return res.status(400).json({
                success: false,
                error: 'Missing product ID',
                message: 'Product ID is required'
            });
        }
        
        if (quantity < 1) {
            return res.status(400).json({
                success: false,
                error: 'Invalid quantity',
                message: 'Quantity must be at least 1'
            });
        }
        
        // Check if product exists and is approved
        const product = await Product.findById(productId);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found',
                message: 'The requested product does not exist'
            });
        }
        
        if (product.status !== 'approved') {
            return res.status(400).json({
                success: false,
                error: 'Product not available',
                message: 'This product is not available for purchase'
            });
        }
        
        // Initialize cart in session if it doesn't exist
        if (!req.session) {
            req.session = {};
        }
        if (!req.session.cart) {
            req.session.cart = [];
        }
        
        // Check if product is already in cart
        const existingItemIndex = req.session.cart.findIndex(
            item => item.productId.toString() === productId
        );
        
        if (existingItemIndex !== -1) {
            // Update quantity if product already exists
            req.session.cart[existingItemIndex].quantity += quantity;
        } else {
            // Add new product to cart
            req.session.cart.push({
                productId: productId,
                quantity: quantity
            });
        }
        
        // Get updated cart
        const cart = req.session.cart;
        const cartTotal = cart.reduce((sum, item) => {
            return sum + (product.price * item.quantity);
        }, 0);
        
        res.json({
            success: true,
            message: 'Product added to cart successfully',
            data: {
                items: cart,
                total: cartTotal,
                itemCount: cart.length
            }
        });
        
    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to add product to cart',
            message: 'An error occurred while adding the product to your cart'
        });
    }
});

/**
 * PUT /api/cart/update
 * Update product quantity in cart (requires authentication)
 * 
 * This endpoint updates the quantity of a product in the cart
 */
router.put('/update', authenticateToken, async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        
        // Validate input
        if (!productId || quantity === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                message: 'Product ID and quantity are required'
            });
        }
        
        if (quantity < 1) {
            return res.status(400).json({
                success: false,
                error: 'Invalid quantity',
                message: 'Quantity must be at least 1'
            });
        }
        
        // Check if cart exists
        if (!req.session?.cart) {
            return res.status(404).json({
                success: false,
                error: 'Cart not found',
                message: 'Your cart is empty'
            });
        }
        
        // Find and update the cart item
        const cartItemIndex = req.session.cart.findIndex(
            item => item.productId.toString() === productId
        );
        
        if (cartItemIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Product not in cart',
                message: 'This product is not in your cart'
            });
        }
        
        // Update quantity
        req.session.cart[cartItemIndex].quantity = quantity;
        
        // If quantity is 0, remove the item
        if (quantity === 0) {
            req.session.cart.splice(cartItemIndex, 1);
        }
        
        res.json({
            success: true,
            message: 'Cart updated successfully',
            data: {
                items: req.session.cart,
                itemCount: req.session.cart.length
            }
        });
        
    } catch (error) {
        console.error('Error updating cart:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update cart',
            message: 'An error occurred while updating your cart'
        });
    }
});

/**
 * DELETE /api/cart/remove/:productId
 * Remove a product from cart (requires authentication)
 * 
 * This endpoint removes a specific product from the user's cart
 */
router.delete('/remove/:productId', authenticateToken, async (req, res) => {
    try {
        const { productId } = req.params;
        
        // Check if cart exists
        if (!req.session?.cart) {
            return res.status(404).json({
                success: false,
                error: 'Cart not found',
                message: 'Your cart is empty'
            });
        }
        
        // Find and remove the cart item
        const cartItemIndex = req.session.cart.findIndex(
            item => item.productId.toString() === productId
        );
        
        if (cartItemIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Product not in cart',
                message: 'This product is not in your cart'
            });
        }
        
        // Remove the item
        req.session.cart.splice(cartItemIndex, 1);
        
        res.json({
            success: true,
            message: 'Product removed from cart successfully',
            data: {
                items: req.session.cart,
                itemCount: req.session.cart.length
            }
        });
        
    } catch (error) {
        console.error('Error removing from cart:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to remove product from cart',
            message: 'An error occurred while removing the product from your cart'
        });
    }
});

/**
 * DELETE /api/cart/clear
 * Clear the entire cart (requires authentication)
 * 
 * This endpoint removes all items from the user's cart
 */
router.delete('/clear', authenticateToken, async (req, res) => {
    try {
        // Clear the cart
        if (req.session) {
            req.session.cart = [];
        }
        
        res.json({
            success: true,
            message: 'Cart cleared successfully',
            data: {
                items: [],
                total: 0,
                itemCount: 0
            }
        });
        
    } catch (error) {
        console.error('Error clearing cart:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to clear cart',
            message: 'An error occurred while clearing your cart'
        });
    }
});

module.exports = router; 