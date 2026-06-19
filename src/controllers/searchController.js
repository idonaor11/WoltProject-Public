const restaurantModel = require('../models/restaurantModel');
const productModel = require('../models/productModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Search restaurants and products by query string
const search = asyncWrapper(async (req, res) => {
    const query = req.params.query.toLowerCase();
    const restaurants = await restaurantModel.getAllRestaurants(true);
    const products = await productModel.getAllProducts(true);
    
    // Filter restaurants matching the query
    const matchedRestaurants = restaurants.filter(r => 
        (r.name && r.name.toLowerCase().includes(query)) || 
        (r.description && r.description.toLowerCase().includes(query))
    );
    
    // Filter products matching the query
    const matchedProducts = products.filter(p => 
        (p.name && p.name.toLowerCase().includes(query)) || 
        (p.description && p.description.toLowerCase().includes(query))
    );
    
    return res.status(200).json({ restaurants: matchedRestaurants, products: matchedProducts });
});

module.exports = { search };
