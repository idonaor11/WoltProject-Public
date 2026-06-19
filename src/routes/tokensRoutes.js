const express = require('express');
const router = express.Router();
const { login } = require('../controllers/usersController');

// Token endpoint compatible with assignment API shape.
router.post('/', login);

module.exports = router;
