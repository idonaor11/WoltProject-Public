const restaurantModel = require('../models/restaurantModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Fetch all restaurants
const getAllRestaurants = asyncWrapper(async (req, res) => {
    const restaurants = restaurantModel.getAllRestaurants(true);
    return res.status(200).json(restaurants);
});

// Create a new restaurant
const createRestaurant = asyncWrapper(async (req, res) => {
    const { name, foodType, latitude, longitude, ownerEmail } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    
    // 📝 יצירת המסעדה בשרת עם כל השדות הנדרשים
    const newRestaurant = restaurantModel.createRestaurant({
        name,
        foodType,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        ownerEmail,
        image: req.body.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
    });
    
    res.location(`/api/restaurants/${newRestaurant.id}`);
    // 🚀 מחזירים את האובייקט המלא כדי שהקומפוננטה בריאקט תתעדכן חלק בלי רענון
    return res.status(201).json(newRestaurant);
});

// Retrieve a specific restaurant by its ID
const getRestaurantById = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const restaurant = restaurantModel.getRestaurantById(id);
    if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });
    return res.status(200).json(restaurant);
});

// Update an existing restaurant
const updateRestaurant = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    
    if (Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "No data provided for update" });
    }
    const updated = restaurantModel.updateRestaurant(id, req.body);
    if (!updated) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    return res.status(204).send();
});

// Delete a restaurant by its ID
const deleteRestaurant = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const deleted = restaurantModel.deleteRestaurant(id);
    if (!deleted) return res.status(404).json({ error: "Restaurant not found" });
    return res.status(204).send();
});

module.exports = { getAllRestaurants, createRestaurant, getRestaurantById, updateRestaurant, deleteRestaurant };