// Import required modules
const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const SubscribedEmail = require('../models/SubscribedEmail');

// Create router instance
const router = express.Router();

/**
 * POST /api/subscriptions/subscribe
 * Subscribe a new email address (public endpoint)
 */
router.post('/subscribe', async (req, res) => {
  try {
    const { email, source = 'homepage' } = req.body;

    // Validate email
    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    // Check if email already exists
    const existingEmail = await SubscribedEmail.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      if (existingEmail.status === 'unsubscribed') {
        // Resubscribe if previously unsubscribed
        existingEmail.status = 'active';
        await existingEmail.save();
        return res.json({
          success: true,
          message: 'Email resubscribed successfully!',
          data: existingEmail
        });
      } else {
        return res.status(400).json({
          success: false,
          error: 'Email is already subscribed'
        });
      }
    }

    // Create new subscription
    const newSubscription = new SubscribedEmail({
      email: email.toLowerCase(),
      source,
      status: 'active'
    });

    await newSubscription.save();

    res.status(201).json({
      success: true,
      message: 'Email subscribed successfully!',
      data: newSubscription
    });

  } catch (error) {
    console.error('Subscription error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Email is already subscribed'
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: errors.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to subscribe email'
    });
  }
});

/**
 * GET /api/subscriptions
 * Get all subscribed emails (admin only)
 */
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { status, source, page = 1, limit = 50 } = req.query;
    
    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (source) filter.source = source;

    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get subscribers with pagination
    const subscribers = await SubscribedEmail.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await SubscribedEmail.countDocuments(filter);

    res.json({
      success: true,
      data: subscribers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch subscribers'
    });
  }
});

/**
 * GET /api/subscriptions/stats
 * Get subscription statistics (admin only)
 */
router.get('/stats', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    // Get counts by status
    const activeCount = await SubscribedEmail.countDocuments({ status: 'active' });
    const unsubscribedCount = await SubscribedEmail.countDocuments({ status: 'unsubscribed' });
    const pendingCount = await SubscribedEmail.countDocuments({ status: 'pending' });
    const totalCount = await SubscribedEmail.countDocuments();

    // Get recent subscriptions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentCount = await SubscribedEmail.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Get subscriptions by source
    const sourceStats = await SubscribedEmail.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      data: {
        total: totalCount,
        active: activeCount,
        unsubscribed: unsubscribedCount,
        pending: pendingCount,
        recent: recentCount,
        bySource: sourceStats
      }
    });

  } catch (error) {
    console.error('Get subscription stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch subscription statistics'
    });
  }
});

/**
 * PUT /api/subscriptions/:id/status
 * Update subscription status (admin only)
 */
router.put('/:id/status', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    // Validate status
    if (!['active', 'unsubscribed', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be active, unsubscribed, or pending'
      });
    }

    // Find and update subscription
    const subscription = await SubscribedEmail.findByIdAndUpdate(
      id,
      { 
        status,
        ...(notes && { notes })
      },
      { new: true, runValidators: true }
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        error: 'Subscription not found'
      });
    }

    res.json({
      success: true,
      message: 'Subscription status updated successfully',
      data: subscription
    });

  } catch (error) {
    console.error('Update subscription status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update subscription status'
    });
  }
});

/**
 * DELETE /api/subscriptions/:id
 * Delete a subscription (admin only)
 */
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const subscription = await SubscribedEmail.findByIdAndDelete(id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        error: 'Subscription not found'
      });
    }

    res.json({
      success: true,
      message: 'Subscription deleted successfully'
    });

  } catch (error) {
    console.error('Delete subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete subscription'
    });
  }
});

module.exports = router;
