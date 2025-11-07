const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { protect, authorizeRoles } = require('../middleware/auth');

// @desc    Get post statistics
// @route   GET /api/stats/posts
// @access  Private (admin only)
router.get('/posts', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const stats = await Post.aggregate([
      {
        $facet: {
          statusCounts: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 }
              }
            }
          ],
          topAuthors: [
            {
              $group: {
                _id: '$author',
                postCount: { $sum: 1 }
              }
            },
            { $sort: { postCount: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'authorInfo'
              }
            },
            { $unwind: '$authorInfo' },
            {
              $project: {
                name: '$authorInfo.name',
                email: '$authorInfo.email',
                postCount: 1
              }
            }
          ],
          totalPosts: [
            { $count: 'count' }
          ]
        }
      }
    ]);

    const statusCounts = {};
    stats[0].statusCounts.forEach(item => {
      statusCounts[item._id] = item.count;
    });

    res.json({
      totalPosts: stats[0].totalPosts[0]?.count || 0,
      publishedPosts: statusCounts.published || 0,
      draftPosts: statusCounts.draft || 0,
      topAuthors: stats[0].topAuthors
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
