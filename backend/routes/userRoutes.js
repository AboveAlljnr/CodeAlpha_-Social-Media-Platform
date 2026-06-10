const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');
const postController = require('../controllers/postController');
const { auth, optionalAuth } = require('../middleware/auth');

// IMPORTANT: named routes must be mounted BEFORE /:id to avoid being parsed as an id
router.get('/search', optionalAuth, userController.searchUsers);

// /me routes — own profile (must come before /:id)
router.get('/me', auth, authController.getMe);
router.put('/me', auth, userController.updateProfile);

// Keep legacy /profile alias
router.put('/profile', auth, userController.updateProfile);

// /:id/posts — get posts by a specific user
router.get('/:id/posts', optionalAuth, postController.getUserPosts);

// /:id — get any user's profile
router.get('/:id', optionalAuth, userController.getProfile);

module.exports = router;
