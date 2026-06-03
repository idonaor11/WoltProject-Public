const express = require('express');
const router = express.Router();

const usersController = require('../usersController');

router.post('/register', usersController.register);
router.post('/login', usersController.login);
router.get('/:userId', usersController.getUserProfile);

module.exports = router;