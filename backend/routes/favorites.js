
// Favorites/Bookmarks Routes

const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');
const Resource = require('../models/Resource');
const { authenticate } = require('../middleware/auth');

// Add to favorites
router.post('/:resourceId', authenticate, async (req, res) => {
    try {
        const { resourceId } = req.params;

        // Check if resource exists
        const resource = await Resource.findById(resourceId);
        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        // Check if already favorited
        const existingFavorite = await Favorite.findOne({
            userId: req.user._id,
            resourceId: resourceId
        });

        if (existingFavorite) {
            return res.status(400).json({ error: 'Resource already in favorites' });
        }

        // Create favorite
        const favorite = new Favorite({
            userId: req.user._id,
            resourceId: resourceId
        });

        await favorite.save();
        await favorite.populate('resourceId');

        res.status(201).json({
            message: 'Added to favorites',
            favorite
        });
    } catch (error) {
        console.error('Add favorite error:', error);
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Resource already in favorites' });
        }
        res.status(500).json({ error: 'Server error' });
    }
});

// Remove from favorites
router.delete('/:resourceId', authenticate, async (req, res) => {
    try {
        const { resourceId } = req.params;

        const favorite = await Favorite.findOneAndDelete({
            userId: req.user._id,
            resourceId: resourceId
        });

        if (!favorite) {
            return res.status(404).json({ error: 'Favorite not found' });
        }

        res.json({ message: 'Removed from favorites' });
    } catch (error) {
        console.error('Remove favorite error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get user's favorites
router.get('/', authenticate, async (req, res) => {
    try {
        const favorites = await Favorite.find({ userId: req.user._id })
            .populate({
                path: 'resourceId',
                populate: { path: 'uploadedBy', select: 'username' }
            })
            .sort({ createdAt: -1 });

        res.json({ favorites });
    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Check if resource is favorited
router.get('/check/:resourceId', authenticate, async (req, res) => {
    try {
        const { resourceId } = req.params;

        const favorite = await Favorite.findOne({
            userId: req.user._id,
            resourceId: resourceId
        });

        res.json({ isFavorited: !!favorite });
    } catch (error) {
        console.error('Check favorite error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;


