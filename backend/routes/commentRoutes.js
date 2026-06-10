const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { auth } = require('../middleware/auth');

router.post('/posts/:postId/comments', auth, commentController.addComment);
router.get('/posts/:postId/comments', commentController.getComments);
router.delete('/comments/:id', auth, commentController.deleteComment);

module.exports = router;
