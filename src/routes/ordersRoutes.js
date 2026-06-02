const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');
const { protectedRoute } = require('../tokenChecker');

// כל הפעולות על הזמנות דורשות משתמש מחובר ולכן ה-Middleware מופעל על כל הנתיבים
router.get('/', protectedRoute, ordersController.getUserOrders);
router.post('/', protectedRoute, ordersController.createOrder);
router.get('/:id', protectedRoute, ordersController.getOrder);
router.patch('/:id', protectedRoute, ordersController.updateOrder);
router.delete('/:id', protectedRoute, ordersController.deleteOrder);

module.exports = router;