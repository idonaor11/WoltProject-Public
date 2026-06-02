const restaurantModel = require('../models/restaurantModel');

const getAllRestaurants = (req, res) => {
    // השליפה היא של מסעדות פעילות בלבד, כפי שהוגדר במודל
    const restaurants = restaurantModel.getAllRestaurants(true);
    return res.status(200).json(restaurants);
};

const createRestaurant = (req, res) => {
    const { name } = req.body;
    
    // טיפול במקרה של קלט חסר לפי הנספח
    if (!name) {
        return res.status(400).json({ error: "Name is required" });
    }

    const newRestaurant = restaurantModel.createRestaurant(req.body);
    
    // הוספת כותרת Location לפי דרישות התרגיל
    res.location(`/api/restaurants/${newRestaurant.id}`);
    return res.status(201).send();
};

const getRestaurantById = (req, res) => {
    const id = req.params.id;
    const restaurant = restaurantModel.getRestaurantById(id);
    
    if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    
    return res.status(200).json(restaurant);
};

const updateRestaurant = (req, res) => {
    const id = req.params.id;
    const updated = restaurantModel.updateRestaurant(id, req.body);
    
    if (!updated) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    
    return res.status(204).send();
};

const deleteRestaurant = (req, res) => {
    const id = req.params.id;
    const deleted = restaurantModel.deleteRestaurant(id);
    
    if (!deleted) {
         return res.status(404).json({ error: "Restaurant not found" });
    }
    
    return res.status(204).send();
};

module.exports = {
    getAllRestaurants,
    createRestaurant,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant
};