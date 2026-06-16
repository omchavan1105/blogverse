const Blog = require('../models/Blog');

// Get all blogs
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }); // Newest first
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single blog by ID
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.json(blog);
  } catch (error) {
    // Check if it's an invalid ObjectId
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

// Create new blog
exports.createBlog = async (req, res) => {
  const { title, content, category, tags, imageUrl, author } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  try {
    const newBlog = new Blog({
      title,
      content,
      category: category || 'Uncategorized',
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      imageUrl: imageUrl || '',
      author: author || 'Anonymous'
    });

    const savedBlog = await newBlog.save();
    res.status(201).json(savedBlog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update blog
exports.updateBlog = async (req, res) => {
  try {
    const { title, content, category, tags, imageUrl } = req.body;
    
    // Process tags if provided as comma-separated string
    let parsedTags;
    if (tags !== undefined) {
      parsedTags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    }

    // Build update object
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (category !== undefined) updateData.category = category;
    if (parsedTags !== undefined) updateData.tags = parsedTags;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedBlog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.json(updatedBlog);
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

// Delete blog
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
    
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Blog not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

// Search blogs
exports.searchBlogs = async (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query.trim()) {
      const allBlogs = await Blog.find().sort({ createdAt: -1 });
      return res.json(allBlogs);
    }

    // Search in title, content, category, or tags using regex (case insensitive)
    const regex = new RegExp(query, 'i');
    
    const results = await Blog.find({
      $or: [
        { title: regex },
        { content: regex },
        { category: regex },
        { tags: { $in: [regex] } }
      ]
    }).sort({ createdAt: -1 });

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Seed initial data (now just ensures at least one post exists in DB)
exports.seedInitialData = async () => {
  try {
    const count = await Blog.countDocuments();
    if (count === 0) {
      await Blog.create({
        title: 'Welcome to MongoDB!',
        content: 'Your blogs are now being saved to a MongoDB database. They will persist even if the server restarts.',
        category: 'Technology',
        tags: ['Database', 'MongoDB', 'Node.js'],
        author: 'System Admin'
      });
      console.log('✅ Initial seed data added to MongoDB');
    }
  } catch (err) {
    console.error('Error seeding data:', err);
  }
};
