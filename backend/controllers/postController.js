const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @desc    Get all published posts (public)
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, sortBy = '-createdAt' } = req.query;
    
    const query = { status: 'published' };
    
    // Add search if provided
    if (search) {
      query.$text = { $search: search };
    }

    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort(sortBy)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Post.countDocuments(query);

    res.json({
      posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalPosts: count,
        hasNext: page * limit < count,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get author's own posts
// @route   GET /api/posts/my
// @access  Private
exports.getMyPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    const query = { author: req.user._id };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$text = { $search: search };
    }

    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Post.countDocuments(query);

    res.json({
      posts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalPosts: count,
        hasNext: page * limit < count,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public (if published)
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name email');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if post is published or user is owner/admin
    if (post.status === 'draft') {
      if (!req.user || (req.user._id.toString() !== post.author._id.toString() && req.user.role !== 'admin')) {
        return res.status(403).json({ message: 'Not authorized to view this post' });
      }
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create post
// @route   POST /api/posts
// @access  Private (author/admin)
exports.createPost = async (req, res) => {
  try {
    const { title, content, status, tags } = req.body;

    const post = await Post.create({
      title,
      content,
      author: req.user._id,
      status: status || 'draft',
      tags: tags || []
    });

    const populatedPost = await Post.findById(post._id).populate('author', 'name email');

    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private (owner/admin)
exports.updatePost = async (req, res) => {
  try {
    const { title, content, status, tags } = req.body;

    req.post.title = title || req.post.title;
    req.post.content = content || req.post.content;
    req.post.status = status || req.post.status;
    req.post.tags = tags || req.post.tags;

    const updatedPost = await req.post.save();
    const populatedPost = await Post.findById(updatedPost._id).populate('author', 'name email');

    res.json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private (owner/admin)
exports.deletePost = async (req, res) => {
  try {
    await req.post.deleteOne();
    // Also delete associated comments
    await Comment.deleteMany({ post: req.params.id });
    res.json({ message: 'Post removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update post status
// @route   PATCH /api/posts/:id/status
// @access  Private (owner/admin)
exports.updatePostStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['draft', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    req.post.status = status;
    const updatedPost = await req.post.save();
    const populatedPost = await Post.findById(updatedPost._id).populate('author', 'name email');

    res.json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get post comments
// @route   GET /api/posts/:id/comments
// @access  Public
exports.getPostComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('author', 'name')
      .sort('-createdAt');

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to post
// @route   POST /api/posts/:id/comments
// @access  Private
exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = await Comment.create({
      content,
      author: req.user._id,
      post: req.params.id
    });

    const populatedComment = await Comment.findById(comment._id).populate('author', 'name');

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
