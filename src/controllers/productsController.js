const productModel = require('../models/productModel');
const recommendationClient = require('../recommendationClient');
const restaurantModel = require('../models/restaurantModel');
const asyncWrapper = require('../utils/asyncWrapper');

const isPositiveNumber = (value) => Number.isFinite(value) && value > 0;

// Fetch all products for a specific restaurant
const getRestaurantProducts = asyncWrapper(async (req, res) => {
    const products = await productModel.getProductByRestaurantId(req.params.id, true);
    return res.status(200).json(products);
});

// Create a new product for a specific restaurant
const createProduct = asyncWrapper(async (req, res) => {
    const restaurantId = req.params.id;
    const restaurant = await restaurantModel.getRestaurantById(restaurantId);
    if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    if (restaurant.ownerEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied. You can only manage products for your own restaurants." });
    }
    if (!req.body.name) {
        return res.status(400).json({ error: "Product name is required" });
    }
    const parsedPrice = Number(req.body.price);
    if (!isPositiveNumber(parsedPrice)) {
        return res.status(400).json({ error: "Product price must be a positive number" });
    }

    //  default dish image
    const defaultDishImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';
    
    // include the image in the saved product object
    const productData = { 
        ...req.body,
        name: String(req.body.name).trim(),
        price: parsedPrice,
        restaurantId,
        image: req.body.image || defaultDishImage
    };
    
    const newProduct = await productModel.createProduct(productData);
    res.location(`/api/restaurants/${restaurantId}/products/${newProduct.id}`);
    return res.status(201).send();
});

// Retrieve a specific product and log the view for recommendations
const getProduct = asyncWrapper(async (req, res) => {
    const pId = req.params.pId;
    const product = await productModel.getProductById(pId);
    if (!product) return res.status(404).json({ error: "Product not found" });
    if (req.user && req.user.userId) {
        recommendationClient.reportProductView(pId, req.user.userId);
    }
    return res.status(200).json(product);
});

// Update an existing product
const updateProduct = asyncWrapper(async (req, res) => {
    const restaurant = await restaurantModel.getRestaurantById(req.params.id);
    if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    if (restaurant.ownerEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied. You can only manage products for your own restaurants." });
    }

    const defaultDishImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';
    const updateData = {
        ...req.body,
        image: req.body.image || defaultDishImage
    };
    if (updateData.price !== undefined) {
        const parsedPrice = Number(updateData.price);
        if (!isPositiveNumber(parsedPrice)) {
            return res.status(400).json({ error: "Product price must be a positive number" });
        }
        updateData.price = parsedPrice;
    }
    if (updateData.name !== undefined && !String(updateData.name).trim()) {
        return res.status(400).json({ error: "Product name cannot be empty" });
    }

    const updated = await productModel.updateProduct(req.params.pId, updateData);
    if (!updated) return res.status(404).json({ error: "Product not found" });
    return res.status(204).send();
});

// Delete a product by its ID
const deleteProduct = asyncWrapper(async (req, res) => {
    const restaurant = await restaurantModel.getRestaurantById(req.params.id);
    if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    if (restaurant.ownerEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied. You can only manage products for your own restaurants." });
    }

    const deleted = await productModel.deleteProduct(req.params.pId);
    if (!deleted) return res.status(404).json({ error: "Product not found" });
    return res.status(204).send();
});

module.exports = { getRestaurantProducts, createProduct, getProduct, updateProduct, deleteProduct };
