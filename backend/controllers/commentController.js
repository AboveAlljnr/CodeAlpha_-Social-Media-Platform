const commentModel = require('../models/commentModel');

const commentController = {
    async addComment(req, res) {
        try {
            const postId = parseInt(req.params.postId);
            const { content } = req.body;

            if (isNaN(postId)) {
                return res.status(400).json({ error: 'Invalid post ID.' });
            }

            if (!content || !content.trim()) {
                return res.status(400).json({ error: 'Comment content is required.' });
            }

            if (content.length > 500) {
                return res.status(400).json({ error: 'Comment must be under 500 characters.' });
            }

            const comment = await commentModel.create(postId, req.user.id, content.trim());

            res.status(201).json({
                message: 'Comment added successfully.',
                comment
            });
        } catch (error) {
            console.error('AddComment error:', error);
            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(404).json({ error: 'Post not found.' });
            }
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getComments(req, res) {
        try {
            const postId = parseInt(req.params.postId);

            if (isNaN(postId)) {
                return res.status(400).json({ error: 'Invalid post ID.' });
            }

            const comments = await commentModel.getByPostId(postId);

            res.json({ comments });
        } catch (error) {
            console.error('GetComments error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async deleteComment(req, res) {
        try {
            const commentId = parseInt(req.params.id);

            if (isNaN(commentId)) {
                return res.status(400).json({ error: 'Invalid comment ID.' });
            }

            const deleted = await commentModel.delete(commentId, req.user.id);

            if (!deleted) {
                return res.status(404).json({ error: 'Comment not found or you are not the owner.' });
            }

            res.json({ message: 'Comment deleted successfully.' });
        } catch (error) {
            console.error('DeleteComment error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = commentController;
