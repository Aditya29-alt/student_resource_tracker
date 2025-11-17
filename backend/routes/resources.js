// ============================================
// Resource Routes


const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resource = require('../models/Resource');
const { authenticate, isAdmin } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /pdf|doc|docx|txt|jpg|jpeg|png|zip|rar/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Allowed: PDF, DOC, DOCX, TXT, JPG, PNG, ZIP, RAR'));
        }
    }
});

// Get all resources with filters and search
router.get('/', async (req, res) => {
    try {
        const {
            type,
            subject,
            search,
            tags,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            page = 1,
            limit = 20
        } = req.query;

        // Build query
        const query = {};

        if (type) {
            query.type = type;
        }

        if (subject) {
            query.subject = { $regex: subject, $options: 'i' };
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        if (tags) {
            const tagArray = Array.isArray(tags) ? tags : [tags];
            query.tags = { $in: tagArray.map(tag => new RegExp(tag, 'i')) };
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const resources = await Resource.find(query)
            .populate('uploadedBy', 'username')
            .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Resource.countDocuments(query);

        res.json({
            resources,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get resources error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get single resource
router.get('/:id', async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id)
            .populate('uploadedBy', 'username');

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        res.json(resource);
    } catch (error) {
        console.error('Get resource error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Upload new resource (authenticated)
router.post('/', authenticate, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'File is required' });
        }

        const { title, description, type, subject, tags } = req.body;

        // Validation
        if (!title || !description || !type || !subject) {
            return res.status(400).json({ error: 'Title, description, type, and subject are required' });
        }

        const resource = new Resource({
            title,
            description,
            type,
            subject,
            fileUrl: `/api/uploads/${req.file.filename}`,
            fileName: req.file.originalname,
            fileSize: req.file.size,
            uploadedBy: req.user._id,
            tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : []
        });

        await resource.save();
        await resource.populate('uploadedBy', 'username');

        res.status(201).json({
            message: 'Resource uploaded successfully',
            resource
        });
    } catch (error) {
        console.error('Upload resource error:', error);
        
        // Delete uploaded file if resource creation failed
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({ error: error.message || 'Server error' });
    }
});

// Update resource (authenticated - own resource or admin)
router.put('/:id', authenticate, async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        // Check if user owns the resource or is admin
        if (resource.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to update this resource' });
        }

        const { title, description, type, subject, tags } = req.body;

        if (title) resource.title = title;
        if (description) resource.description = description;
        if (type) resource.type = type;
        if (subject) resource.subject = subject;
        if (tags) resource.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());

        await resource.save();
        await resource.populate('uploadedBy', 'username');

        res.json({
            message: 'Resource updated successfully',
            resource
        });
    } catch (error) {
        console.error('Update resource error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete resource (authenticated - own resource or admin)
router.delete('/:id', authenticate, async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ error: 'Resource not found' });
        }

        // Check if user owns the resource or is admin
        if (resource.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to delete this resource' });
        }

        // Delete file
        const filePath = path.join(__dirname, '../uploads', path.basename(resource.fileUrl));
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await Resource.findByIdAndDelete(req.params.id);

        res.json({ message: 'Resource deleted successfully' });
    } catch (error) {
        console.error('Delete resource error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get subjects list
router.get('/meta/subjects', async (req, res) => {
    try {
        const subjects = await Resource.distinct('subject');
        res.json({ subjects });
    } catch (error) {
        console.error('Get subjects error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get resource types
router.get('/meta/types', async (req, res) => {
    try {
        const types = ['Notes', 'Assignment', 'PYQ', 'Study Material'];
        res.json({ types });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;


