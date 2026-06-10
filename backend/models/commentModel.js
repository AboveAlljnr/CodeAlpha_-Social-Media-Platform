const pool = require('../config/db');

const commentModel = {
    async create(postId, userId, content) {
        const [result] = await pool.execute(
            'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
            [postId, userId, content]
        );

        const [rows] = await pool.execute(
            `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at,
                    u.username, u.avatar_url
             FROM comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.id = ?`,
            [result.insertId]
        );

        return rows[0];
    },

    async getByPostId(postId) {
        const [rows] = await pool.execute(
            `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at,
                    u.username, u.avatar_url
             FROM comments c
             JOIN users u ON c.user_id = u.id
             WHERE c.post_id = ?
             ORDER BY c.created_at ASC`,
            [postId]
        );
        return rows;
    },

    async delete(commentId, userId) {
        const [result] = await pool.execute(
            'DELETE FROM comments WHERE id = ? AND user_id = ?',
            [commentId, userId]
        );
        return result.affectedRows > 0;
    }
};

module.exports = commentModel;
