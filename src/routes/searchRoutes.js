const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// Search for restaurants and products based on a query parameter
router.get('/:query', searchController.search);

module.exports = router;