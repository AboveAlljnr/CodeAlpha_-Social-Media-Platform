const likeModel = require('../models/likeModel');

const likeController = {
    async toggleLike(req, res) {
        try {
            const postId = parseInt(req.params.postId);

            if (isNaN(postId)) {
                return res.status(400).json({ error: 'Invalid post ID.' });
            }

            const result = await likeModel.toggle(postId, req.user.id);

            res.json({
                message: result.liked ? 'Post liked.' : 'Post unliked.',
                liked: result.liked,
                likeCount: result.likeCount
            });
        } catch (error) {
            console.error('ToggleLike error:', error);
            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(404).json({ error: 'Post not found.' });
            }
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = likeController;
