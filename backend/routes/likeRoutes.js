const express = require('express');
const router = express.Router();
const likeController = require('../controllers/likeController');
const { auth } = require('../middleware/auth');

router.post('/posts/:postId/like', auth, likeController.toggleLike);

module.exports = router;
