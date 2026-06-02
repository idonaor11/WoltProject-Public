const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');
const { protectedRoute } = require('../tokenChecker');

router.get('/:id/products', productsController.getRestaurantProducts);
router.post('/:id/products', productsController.createProduct);

// הפעלת ה-Middleware על נתיב זה כדי לחלץ את מזהה המשתמש עבור שרת ה-TCP
router.get('/:id/products/:pId', protectedRoute, productsController.getProduct);
router.patch('/:id/products/:pId', productsController.updateProduct);
router.delete('/:id/products/:pId', productsController.deleteProduct);

module.exports = router;