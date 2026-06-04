const productModel = require('../models/productModel');
const recommendationClient = require('../recommendationClient');
const asyncWrapper = require('../utils/asyncWrapper');

// Fetch all products for a specific restaurant
const getRestaurantProducts = asyncWrapper(async (req, res) => {
    const products = productModel.getProductByRestaurantId(req.params.id, true);
    return res.status(200).json(products);
});

// Create a new product for a specific restaurant
const createProduct = asyncWrapper(async (req, res) => {
    const restaurantId = parseInt(req.params.id);
    const restaurant = restaurantModel.getRestaurantById(restaurantId);
    if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    const productData = { ...req.body, restaurantId };
    const newProduct = productModel.createProduct(productData);
    res.location(`/api/restaurants/${restaurantId}/products/${newProduct.id}`);
    return res.status(201).send();
});

// Retrieve a specific product and log the view for recommendations
const getProduct = asyncWrapper(async (req, res) => {
    const pId = req.params.pId;
    const product = productModel.getProductById(pId);
    if (!product) return res.status(404).json({ error: "Product not found" });
    if (req.user && req.user.userId) {
        recommendationClient.reportProductView(pId, req.user.userId);
    }
    return res.status(200).json(product);
});

// Update an existing product
const updateProduct = asyncWrapper(async (req, res) => {
    const updated = productModel.updateProduct(req.params.pId, req.body);
    if (!updated) return res.status(404).json({ error: "Product not found" });
    return res.status(204).send();
});

// Delete a product by its ID
const deleteProduct = asyncWrapper(async (req, res) => {
    const deleted = productModel.deleteProduct(req.params.pId);
    if (!deleted) return res.status(404).json({ error: "Product not found" });
    return res.status(204).send();
});

module.exports = { getRestaurantProducts, createProduct, getProduct, updateProduct, deleteProduct };