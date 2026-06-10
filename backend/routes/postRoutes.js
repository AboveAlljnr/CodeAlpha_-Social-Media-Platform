const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { auth, optionalAuth } = require('../middleware/auth');

// IMPORTANT: named routes must be mounted BEFORE /:id
router.get('/trends', optionalAuth, postController.getTrends);

router.post('/', auth, postController.createPost);
router.get('/', optionalAuth, postController.getAllPosts);
router.get('/user/:userId', optionalAuth, postController.getUserPosts);
router.get('/:id', optionalAuth, postController.getPost);
router.delete('/:id', auth, postController.deletePost);

module.exports = router;
