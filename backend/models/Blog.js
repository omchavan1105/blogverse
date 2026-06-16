const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'Uncategorized'
  },
  tags: {
    type: [String],
    default: []
  },
  imageUrl: {
    type: String,
    default: ''
  },
  author: {
    type: String,
    default: 'Anonymous'
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Configure the schema to return 'id' instead of '_id' and remove '__v' when converted to JSON
blogSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    delete ret._id;
  }
});

const Blog = mongoose.model('Blog', blogSchema);

module.exports = Blog;
