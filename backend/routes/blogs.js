const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');

const { protect } = require('../middleware/auth');

// Search route must come before /:id route!
router.get('/search', blogController.searchBlogs);

// CRUD routes
router.get('/', blogController.getBlogs);
router.get('/:id', blogController.getBlogById);
router.post('/', protect, blogController.createBlog);
router.put('/:id', protect, blogController.updateBlog);
router.delete('/:id', protect, blogController.deleteBlog);

module.exports = router;
