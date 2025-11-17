
const express = require('express');
const router = express.Router();
const Download = require('../models/Download');
const Resource = require('../models/Resource');
const { authenticate } = require('../middleware/auth');
const path = require('path');

// Track download
router.get('/:resourceId', authenticate, async (req, res) => {
    try {
        const { resourceId } = req.params;
        const resource = await Resource.findById(resourceId);

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        // Check if download already tracked for this user-resource combination
        const existingDownload = await Download.findOne({
            userId: req.user._id,
            resourceId: resourceId
        });

        if (!existingDownload) {
            // Create download record
            const download = new Download({
                userId: req.user._id,
                resourceId: resourceId,
                ipAddress: req.ip || req.connection.remoteAddress,
                userAgent: req.get('user-agent')
            });

            await download.save();

            // Increment download count
            resource.downloadCount += 1;
            await resource.save();
        }

        // Serve the file
        const fileName = resource.storedFileName; 

        const filePath = path.join(__dirname, '../uploads', fileName);

        res.download(filePath, resource.fileName, (err) => {
            if (err) {
                console.error('Download error:', err);
                res.status(500).json({ error: 'Error downloading file' });
            }
        });
    } catch (error) {
        console.error('Download tracking error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get download history for user
router.get('/history', authenticate, async (req, res) => {
    try {
        const downloads = await Download.find({ userId: req.user._id })
            .populate('resourceId')
            .sort({ downloadedAt: -1 })
            .limit(50);

        res.json({ downloads });
    } catch (error) {
        console.error('Get download history error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get download statistics
router.get('/stats', authenticate, async (req, res) => {
    try {
        const totalDownloads = await Download.countDocuments({ userId: req.user._id });
        
        const downloadsByType = await Download.aggregate([
            { $match: { userId: req.user._id } },
            { $lookup: { from: 'resources', localField: 'resourceId', foreignField: '_id', as: 'resource' } },
            { $unwind: '$resource' },
            { $group: { _id: '$resource.type', count: { $sum: 1 } } }
        ]);

        const downloadsBySubject = await Download.aggregate([
            { $match: { userId: req.user._id } },
            { $lookup: { from: 'resources', localField: 'resourceId', foreignField: '_id', as: 'resource' } },
            { $unwind: '$resource' },
            { $group: { _id: '$resource.subject', count: { $sum: 1 } } }
        ]);

        res.json({
            totalDownloads,
            downloadsByType,
            downloadsBySubject
        });
    } catch (error) {
        console.error('Get download stats error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;


