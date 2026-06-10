const pool = require('../config/db');

const likeModel = {
    async toggle(postId, userId) {
        const [existing] = await pool.execute(
            'SELECT id FROM likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );

        if (existing.length > 0) {
            await pool.execute(
                'DELETE FROM likes WHERE post_id = ? AND user_id = ?',
                [postId, userId]
            );
        } else {
            await pool.execute(
                'INSERT INTO likes (post_id, user_id) VALUES (?, ?)',
                [postId, userId]
            );
        }

        const likeCount = await this.getLikeCount(postId);
        return {
            liked: existing.length === 0,
            likeCount
        };
    },

    async getLikeCount(postId) {
        const [rows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM likes WHERE post_id = ?',
            [postId]
        );
        return rows[0].count;
    },

    async hasLiked(postId, userId) {
        const [rows] = await pool.execute(
            'SELECT id FROM likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );
        return rows.length > 0;
    }
};

module.exports = likeModel;
