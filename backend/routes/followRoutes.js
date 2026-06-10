const express = require('express');
const router = express.Router();
const followController = require('../controllers/followController');
const { auth } = require('../middleware/auth');

router.post('/users/:userId/follow', auth, followController.toggleFollow);
router.get('/users/:userId/followers', followController.getFollowers);
router.get('/users/:userId/following', followController.getFollowing);

module.exports = router;
