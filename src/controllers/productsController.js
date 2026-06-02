const productModel = require('../models/productModel');
const recommendationClient = require('../recommendationClient');

const getRestaurantProducts = (req, res) => {
    const products = productModel.getProductByRestaurantId(req.params.id, true);
    return res.status(200).json(products);
};

const createProduct = (req, res) => {
    const productData = { ...req.body, restaurantId: parseInt(req.params.id) };
    const newProduct = productModel.createProduct(productData);
    
    res.location(`/api/restaurants/${req.params.id}/products/${newProduct.id}`);
    return res.status(201).send();
};

const getProduct = (req, res) => {
    const pId = req.params.pId;
    const product = productModel.getProductById(pId);
    
    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }
    
    // קריאה לשרת ה-TCP לדיווח על צפייה, מבוצע רק אם המשתמש מחובר ויש לו טוקן
    if (req.user && req.user.userId) {
        recommendationClient.reportProductView(pId, req.user.userId);
    }
    
    return res.status(200).json(product);
};

const updateProduct = (req, res) => {
    const updated = productModel.updateProduct(req.params.pId, req.body);
    
    if (!updated) {
        return res.status(404).json({ error: "Product not found" });
    }
    
    return res.status(204).send();
};

const deleteProduct = (req, res) => {
    const deleted = productModel.deleteProduct(req.params.pId);
    
    if (!deleted) {
         return res.status(404).json({ error: "Product not found" });
    }
    
    return res.status(204).send();
};

module.exports = {
    getRestaurantProducts,
    createProduct,
    getProduct,
    updateProduct,
    deleteProduct
};