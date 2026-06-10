const followModel = require('../models/followModel');

const followController = {
    async toggleFollow(req, res) {
        try {
            const followedId = parseInt(req.params.userId);

            if (isNaN(followedId)) {
                return res.status(400).json({ error: 'Invalid user ID.' });
            }

            if (req.user.id === followedId) {
                return res.status(400).json({ error: 'You cannot follow yourself.' });
            }

            const result = await followModel.toggle(req.user.id, followedId);

            res.json({
                message: result.following ? 'User followed.' : 'User unfollowed.',
                following: result.following
            });
        } catch (error) {
            console.error('ToggleFollow error:', error);
            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(404).json({ error: 'User not found.' });
            }
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getFollowers(req, res) {
        try {
            const userId = parseInt(req.params.userId);

            if (isNaN(userId)) {
                return res.status(400).json({ error: 'Invalid user ID.' });
            }

            const followers = await followModel.getFollowers(userId);

            res.json({ followers });
        } catch (error) {
            console.error('GetFollowers error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async getFollowing(req, res) {
        try {
            const userId = parseInt(req.params.userId);

            if (isNaN(userId)) {
                return res.status(400).json({ error: 'Invalid user ID.' });
            }

            const following = await followModel.getFollowing(userId);

            res.json({ following });
        } catch (error) {
            console.error('GetFollowing error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = followController;
