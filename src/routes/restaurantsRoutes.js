const express = require('express');
const router = express.Router();
const restaurantsController = require('../controllers/restaurantsController');
const { protectedRoute, requireRole } = require('../tokenChecker');

// Get all restaurants
router.get('/', restaurantsController.getAllRestaurants);

// Create a new restaurant
router.post('/', protectedRoute, requireRole('owner'), restaurantsController.createRestaurant);

// Retrieve a specific restaurant by its ID
router.get('/:id', restaurantsController.getRestaurantById);

// Update a specific restaurant
router.patch('/:id', protectedRoute, requireRole('owner'), restaurantsController.updateRestaurant);

// Delete a specific restaurant
router.delete('/:id', protectedRoute, requireRole('owner'), restaurantsController.deleteRestaurant);

module.exports = router;
