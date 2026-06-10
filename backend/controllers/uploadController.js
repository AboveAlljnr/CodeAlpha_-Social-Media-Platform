const path = require('path');
const fs = require('fs');
const userModel = require('../models/userModel');

const uploadController = {
    async uploadAvatar(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'No file uploaded.' });
            }

            if (req.file.size > 2 * 1024 * 1024) {
                return res.status(400).json({ error: 'Image must be under 2MB.' });
            }

            const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!allowed.includes(req.file.mimetype)) {
                return res.status(400).json({ error: 'Only JPEG, PNG, GIF, and WebP images are allowed.' });
            }

            // Delete old avatar if exists
            try {
                const oldUser = await userModel.findById(req.user.id);
                if (oldUser && oldUser.avatar_url) {
                    const oldPath = path.join(__dirname, '..', oldUser.avatar_url);
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                    }
                }
            } catch (e) {
                // Non-critical — ignore cleanup errors
            }

            const avatarUrl = `/uploads/${req.file.filename}`;
            const user = await userModel.updateAvatar(req.user.id, avatarUrl);

            res.json({
                message: 'Avatar updated successfully.',
                user,
                avatarUrl
            });
        } catch (error) {
            console.error('UploadAvatar error:', error);
            res.status(500).json({ error: 'Internal server error.' });
        }
    }
};

module.exports = uploadController;