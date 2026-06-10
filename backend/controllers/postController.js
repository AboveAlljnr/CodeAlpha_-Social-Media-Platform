const postModel = require('../models/postModel');
const pool = require('../config/db');

const postController = {
    async createPost(req, res) {
        try {
            const { content } = req.body;

            if (!content || !content.trim()) {
                return res.status(400).json({ error: 'Post content is required.' });
            }

            if (content.length > 1000) {
                return res.status(400).json({ error: 'Post content must be under 1000 characters.' });
            }

            const post = await postModel.create(req.user.id, content.trim());

            res.status(201).json({
                message: 'Post created successfully.',
                post
            });
        } catch (error) {
            console.error('CreatePost error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getAllPosts(req, res) {
        try {
            const page = Math.max(1, parseInt(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
            const offset = (page - 1) * limit;

            const currentUserId = req.user ? req.user.id : null;
            const followingOnly = req.query.tab === 'following';
            const searchQuery = (req.query.q || '').trim();

            if (followingOnly && !currentUserId) {
                return res.json({ posts: [], page, limit, hasMore: false });
            }

            const posts = await postModel.getAll(currentUserId, limit, offset, followingOnly, searchQuery);

            res.json({
                posts,
                page,
                limit,
                hasMore: posts.length >= limit
            });
        } catch (error) {
            console.error('GetAllPosts error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getPost(req, res) {
        try {
            const postId = parseInt(req.params.id);

            if (isNaN(postId)) {
                return res.status(400).json({ error: 'Invalid post ID.' });
            }

            const currentUserId = req.user ? req.user.id : null;
            const post = await postModel.getById(postId, currentUserId);

            if (!post) {
                return res.status(404).json({ error: 'Post not found.' });
            }

            res.json({ post });
        } catch (error) {
            console.error('GetPost error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getUserPosts(req, res) {
        try {
            const userId = parseInt(req.params.userId || req.params.id);

            if (isNaN(userId)) {
                return res.status(400).json({ error: 'Invalid user ID.' });
            }

            const page = Math.max(1, parseInt(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
            const offset = (page - 1) * limit;

            const currentUserId = req.user ? req.user.id : null;
            const posts = await postModel.getByUserId(userId, currentUserId, limit, offset);

            res.json({
                posts,
                page,
                limit
            });
        } catch (error) {
            console.error('GetUserPosts error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getTrends(req, res) {
        try {
            const [rows] = await pool.execute(
                `SELECT content FROM posts ORDER BY created_at DESC LIMIT 200`
            );

            const hashtagCount = {};
            rows.forEach(row => {
                const matches = row.content.match(/#\w+/g);
                if (matches) {
                    matches.forEach(tag => {
                        const lower = tag.toLowerCase();
                        hashtagCount[lower] = (hashtagCount[lower] || 0) + 1;
                    });
                }
            });

            const trends = Object.entries(hashtagCount)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([name, count]) => ({ name, count }));

            res.json({ trends });
        } catch (error) {
            console.error('GetTrends error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async deletePost(req, res) {
        try {
            const postId = parseInt(req.params.id);

            if (isNaN(postId)) {
                return res.status(400).json({ error: 'Invalid post ID.' });
            }

            const deleted = await postModel.delete(postId, req.user.id);

            if (!deleted) {
                return res.status(404).json({ error: 'Post not found or you are not the owner.' });
            }

            res.json({ message: 'Post deleted successfully.' });
        } catch (error) {
            console.error('DeletePost error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = postController;
