const pool = require('../config/db');

const followModel = {
    async toggle(followerId, followedId) {
        const [existing] = await pool.execute(
            'SELECT id FROM follows WHERE follower_id = ? AND followed_id = ?',
            [followerId, followedId]
        );

        if (existing.length > 0) {
            await pool.execute(
                'DELETE FROM follows WHERE follower_id = ? AND followed_id = ?',
                [followerId, followedId]
            );
            return { following: false };
        } else {
            await pool.execute(
                'INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)',
                [followerId, followedId]
            );
            return { following: true };
        }
    },

    async getFollowers(userId) {
        const [rows] = await pool.execute(
            `SELECT u.id, u.username, u.avatar_url, u.bio, f.created_at AS followed_at
             FROM follows f
             JOIN users u ON f.follower_id = u.id
             WHERE f.followed_id = ?
             ORDER BY f.created_at DESC`,
            [userId]
        );
        return rows;
    },

    async getFollowing(userId) {
        const [rows] = await pool.execute(
            `SELECT u.id, u.username, u.avatar_url, u.bio, f.created_at AS followed_at
             FROM follows f
             JOIN users u ON f.followed_id = u.id
             WHERE f.follower_id = ?
             ORDER BY f.created_at DESC`,
            [userId]
        );
        return rows;
    },

    async isFollowing(followerId, followedId) {
        const [rows] = await pool.execute(
            'SELECT id FROM follows WHERE follower_id = ? AND followed_id = ?',
            [followerId, followedId]
        );
        return rows.length > 0;
    },

    async getFollowerCount(userId) {
        const [rows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM follows WHERE followed_id = ?',
            [userId]
        );
        return rows[0].count;
    },

    async getFollowingCount(userId) {
        const [rows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM follows WHERE follower_id = ?',
            [userId]
        );
        return rows[0].count;
    }
};

module.exports = followModel;
