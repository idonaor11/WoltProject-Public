const express = require('express');
const router = express.Router();
const restaurantsController = require('../controllers/restaurantsController');

// Get all restaurants
router.get('/', restaurantsController.getAllRestaurants);

// Create a new restaurant
router.post('/', restaurantsController.createRestaurant);

// Retrieve a specific restaurant by its ID
router.get('/:id', restaurantsController.getRestaurantById);

// Update a specific restaurant
router.patch('/:id', restaurantsController.updateRestaurant);

// Delete a specific restaurant
router.delete('/:id', restaurantsController.deleteRestaurant);

module.exports = router;