const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');
const { protectedRoute } = require('../tokenChecker');

// All order operations require an authenticated user, so the middleware is applied to all routes
router.get('/', protectedRoute, ordersController.getUserOrders);
router.post('/', protectedRoute, ordersController.createOrder);
router.get('/:id', protectedRoute, ordersController.getOrder);
router.patch('/:id', protectedRoute, ordersController.updateOrder);
router.delete('/:id', protectedRoute, ordersController.deleteOrder);

module.exports = router;