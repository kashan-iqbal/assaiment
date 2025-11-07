const express = require('express');
const router = express.Router();
const {
  getPosts,
  getMyPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  updatePostStatus,
  getPostComments,
  addComment
} = require('../controllers/postController');
const { protect, checkPostOwnership } = require('../middleware/auth');
const { validatePost, validateComment } = require('../middleware/validation');

// Public routes
router.get('/', getPosts);
router.get('/:id', getPost);
router.get('/:id/comments', getPostComments);

// Protected routes
router.use(protect);
router.get('/my/posts', getMyPosts);
router.post('/', validatePost, createPost);
router.put('/:id', checkPostOwnership, validatePost, updatePost);
router.delete('/:id', checkPostOwnership, deletePost);
router.patch('/:id/status', checkPostOwnership, updatePostStatus);
router.post('/:id/comments', validateComment, addComment);

module.exports = router;
