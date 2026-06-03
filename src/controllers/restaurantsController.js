const restaurantModel = require('../models/restaurantModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Fetch all restaurants
const getAllRestaurants = asyncWrapper(async (req, res) => {
    const restaurants = restaurantModel.getAllRestaurants(true);
    return res.status(200).json(restaurants);
});

// Create a new restaurant
const createRestaurant = asyncWrapper(async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const newRestaurant = restaurantModel.createRestaurant(req.body);
    res.location(`/api/restaurants/${newRestaurant.id}`);
    return res.status(201).send();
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