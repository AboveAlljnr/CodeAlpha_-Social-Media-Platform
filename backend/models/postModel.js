const pool = require('../config/db');

const postModel = {
    async create(userId, content) {
        const [result] = await pool.execute(
            'INSERT INTO posts (user_id, content) VALUES (?, ?)',
            [userId, content]
        );
        return this.getById(result.insertId, userId);
    },

    async getAll(currentUserId, limit = 20, offset = 0, followingOnly = false, searchQuery = '') {
        let query;
        let params;

        if (followingOnly && currentUserId) {
            query = `
                SELECT 
                    p.id,
                    p.user_id,
                    p.content,
                    p.created_at,
                    u.username,
                    u.avatar_url,
                    (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likeCount,
                    (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS commentCount,
                    (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) AS hasLiked
                FROM posts p
                JOIN users u ON p.user_id = u.id
                WHERE p.user_id IN (SELECT followed_id FROM follows WHERE follower_id = ?)
                ${searchQuery ? 'AND (p.content LIKE ? OR u.username LIKE ?)' : ''}
                ORDER BY p.created_at DESC
                LIMIT ? OFFSET ?
            `;
            params = [currentUserId, currentUserId];
            if (searchQuery) {
                const like = `%${searchQuery}%`;
                params.push(like, like);
            }
            params.push(limit, offset);
        } else {
            query = `
                SELECT 
                    p.id,
                    p.user_id,
                    p.content,
                    p.created_at,
                    u.username,
                    u.avatar_url,
                    (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likeCount,
                    (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS commentCount
                    ${currentUserId
                        ? ', (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) AS hasLiked'
                        : ', 0 AS hasLiked'
                    }
                FROM posts p
                JOIN users u ON p.user_id = u.id
                ${searchQuery ? 'WHERE (p.content LIKE ? OR u.username LIKE ?)' : ''}
                ORDER BY p.created_at DESC
                LIMIT ? OFFSET ?
            `;

            params = currentUserId ? [currentUserId] : [];
            if (searchQuery) {
                const like = `%${searchQuery}%`;
                params.push(like, like);
            }
            params.push(limit, offset);
        }

        const [rows] = await pool.query(query, params);

        return rows.map(row => ({
            ...row,
            hasLiked: Boolean(row.hasLiked)
        }));
    },

    async getById(postId, currentUserId) {
        const query = `
            SELECT 
                p.id,
                p.user_id,
                p.content,
                p.created_at,
                u.username,
                u.avatar_url,
                (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likeCount,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS commentCount
                ${currentUserId
                    ? ', (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) AS hasLiked'
                    : ', 0 AS hasLiked'
                }
            FROM posts p
            JOIN users u ON p.user_id = u.id
            WHERE p.id = ?
        `;

        const params = currentUserId
            ? [currentUserId, postId]
            : [postId];

        const [rows] = await pool.execute(query, params);

        if (!rows[0]) return null;

        return {
            ...rows[0],
            hasLiked: Boolean(rows[0].hasLiked)
        };
    },

    async getByUserId(userId, currentUserId, limit = 20, offset = 0) {
        const query = `
            SELECT 
                p.id,
                p.user_id,
                p.content,
                p.created_at,
                u.username,
                u.avatar_url,
                (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likeCount,
                (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS commentCount
                ${currentUserId
                    ? ', (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) AS hasLiked'
                    : ', 0 AS hasLiked'
                }
            FROM posts p
            JOIN users u ON p.user_id = u.id
            WHERE p.user_id = ?
            ORDER BY p.created_at DESC
            LIMIT ? OFFSET ?
        `;

        const params = currentUserId
            ? [currentUserId, userId, limit, offset]
            : [userId, limit, offset];

        const [rows] = await pool.query(query, params);

        return rows.map(row => ({
            ...row,
            hasLiked: Boolean(row.hasLiked)
        }));
    },

    async delete(postId, userId) {
        const [result] = await pool.execute(
            'DELETE FROM posts WHERE id = ? AND user_id = ?',
            [postId, userId]
        );
        return result.affectedRows > 0;
    }
};

module.exports = postModel;
