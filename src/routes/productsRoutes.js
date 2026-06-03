const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');
const { protectedRoute } = require('../tokenChecker');

// Get all products for a specific restaurant
router.get('/:id/products', productsController.getRestaurantProducts);

// Create a new product for a specific restaurant
router.post('/:id/products', productsController.createProduct);

// Apply middleware to this route to extract the user ID for the TCP server
router.get('/:id/products/:pId', protectedRoute, productsController.getProduct);

// Update a specific product
router.patch('/:id/products/:pId', productsController.updateProduct);

// Delete a specific product
router.delete('/:id/products/:pId', productsController.deleteProduct);

module.exports = router;