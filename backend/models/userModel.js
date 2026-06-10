const pool = require('../config/db');

const userModel = {
    async findByEmail(email) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0] || null;
    },

    async findByUsername(username) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );
        return rows[0] || null;
    },

    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT id, username, email, bio, avatar_url, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    },

    async create(username, email, passwordHash) {
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, passwordHash]
        );
        return { id: result.insertId, username, email };
    },

    async updateBio(userId, bio) {
        await pool.execute(
            'UPDATE users SET bio = ? WHERE id = ?',
            [bio, userId]
        );
        return this.findById(userId);
    },

    async updateAvatar(userId, avatarUrl) {
        await pool.execute(
            'UPDATE users SET avatar_url = ? WHERE id = ?',
            [avatarUrl, userId]
        );
        return this.findById(userId);
    },

    async getProfile(userId, currentUserId) {
        const [rows] = await pool.execute(
            'SELECT id, username, email, bio, avatar_url, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (!rows[0]) return null;

        const user = rows[0];

        const [followerCountRows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM follows WHERE followed_id = ?',
            [userId]
        );

        const [followingCountRows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM follows WHERE follower_id = ?',
            [userId]
        );

        const [postsCountRows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM posts WHERE user_id = ?',
            [userId]
        );

        let isFollowing = false;
        if (currentUserId) {
            const [followRows] = await pool.execute(
                'SELECT id FROM follows WHERE follower_id = ? AND followed_id = ?',
                [currentUserId, userId]
            );
            isFollowing = followRows.length > 0;
        }

        return {
            ...user,
            followerCount: followerCountRows[0].count,
            followingCount: followingCountRows[0].count,
            postsCount: postsCountRows[0].count,
            isFollowing
        };
    }
};

module.exports = userModel;
