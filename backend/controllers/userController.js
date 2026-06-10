const userModel = require('../models/userModel');
const pool = require('../config/db');

const userController = {
    async getProfile(req, res) {
        try {
            const userId = parseInt(req.params.id);

            if (isNaN(userId)) {
                return res.status(400).json({ error: 'Invalid user ID.' });
            }

            const currentUserId = req.user ? req.user.id : null;
            const profile = await userModel.getProfile(userId, currentUserId);

            if (!profile) {
                return res.status(404).json({ error: 'User not found.' });
            }

            res.json({ user: profile });
        } catch (error) {
            console.error('GetProfile error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async updateProfile(req, res) {
        try {
            const { bio } = req.body;

            if (bio === undefined || bio === null) {
                return res.status(400).json({ error: 'Bio field is required.' });
            }

            if (bio.length > 200) {
                return res.status(400).json({ error: 'Bio must be under 200 characters.' });
            }

            const user = await userModel.updateBio(req.user.id, bio);

            res.json({
                message: 'Profile updated successfully.',
                user
            });
        } catch (error) {
            console.error('UpdateProfile error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    },

    async searchUsers(req, res) {
        try {
            const { q } = req.query;

            if (!q || !q.trim()) {
                const currentUserId = req.user ? req.user.id : null;
                let sql;
                let params;
                if (currentUserId) {
                    sql = `SELECT id, username, avatar_url, bio FROM users WHERE id != ? AND id NOT IN (SELECT followed_id FROM follows WHERE follower_id = ?) ORDER BY RAND() LIMIT 5`;
                    params = [currentUserId, currentUserId];
                } else {
                    sql = `SELECT id, username, avatar_url, bio FROM users ORDER BY RAND() LIMIT 5`;
                    params = [];
                }
                const [rows] = await pool.execute(sql, params);
                return res.json({ users: rows });
            }

            const searchTerm = `%${q.trim()}%`;

            const [rows] = await pool.execute(
                `SELECT id, username, avatar_url, bio
                 FROM users
                 WHERE username LIKE ?
                 ORDER BY username ASC
                 LIMIT 20`,
                [searchTerm]
            );

            res.json({ users: rows });
        } catch (error) {
            console.error('SearchUsers error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = userController;
