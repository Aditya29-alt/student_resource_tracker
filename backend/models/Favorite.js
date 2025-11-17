// ============================================
// Favorite/Bookmark Model
// ============================================

const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure one favorite per user-resource combination
favoriteSchema.index({ userId: 1, resourceId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);


