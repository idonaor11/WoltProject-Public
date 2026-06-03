const express = require('express');
const router = express.Router();

const usersController = require('../controllers/usersController');
router.post('/', usersController.register); 
router.post('/register', usersController.register);
router.post('/login', usersController.login);
router.get('/:userId', usersController.getUserProfile);

module.exports = router;