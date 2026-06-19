const express = require('express');
const router = express.Router();

const usersController = require('../controllers/usersController');

// Register a new user (default route)
router.post('/', usersController.register); 

// Register a new user (explicit route) 
router.post('/register', usersController.register);

// Authenticate user and login
router.post('/login', usersController.login);

// Retrieve a user's profile by their ID
router.get('/:userId', usersController.getUserProfile);


router.get('/debug-users', usersController.getAllUsersDebug);
module.exports = router;