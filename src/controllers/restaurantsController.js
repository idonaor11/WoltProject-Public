const restaurantModel = require('../models/restaurantModel');
const asyncWrapper = require('../utils/asyncWrapper');

const isValidCoordinate = (value) => Number.isFinite(value);

const calculateDistanceKm = (from, restaurant) => {
    const userLat = Number(from.latitude);
    const userLon = Number(from.longitude);
    const restaurantLat = Number(restaurant.latitude);
    const restaurantLon = Number(restaurant.longitude);

    if (
        !isValidCoordinate(userLat) ||
        !isValidCoordinate(userLon) ||
        !isValidCoordinate(restaurantLat) ||
        !isValidCoordinate(restaurantLon)
    ) {
        return null;
    }

    const earthRadiusKm = 6371;
    const toRadians = (degrees) => (degrees * Math.PI) / 180;
    const dLat = toRadians(restaurantLat - userLat);
    const dLon = toRadians(restaurantLon - userLon);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(userLat)) *
        Math.cos(toRadians(restaurantLat)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return earthRadiusKm * c;
};

const sortRestaurantsByDistance = (restaurants, location) =>
    restaurants
        .map((restaurant) => ({
            ...restaurant,
            distanceKm: calculateDistanceKm(location, restaurant)
        }))
        .sort((a, b) => {
            if (a.distanceKm === null && b.distanceKm === null) return 0;
            if (a.distanceKm === null) return 1;
            if (b.distanceKm === null) return -1;
            if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
            return String(a.name || '').localeCompare(String(b.name || ''));
        });

// Fetch all restaurants
const getAllRestaurants = asyncWrapper(async (req, res) => {
    const restaurants = await restaurantModel.getAllRestaurants(true);
    const latitude = Number(req.query.latitude);
    const longitude = Number(req.query.longitude);

    if (isValidCoordinate(latitude) && isValidCoordinate(longitude)) {
        return res.status(200).json(
            sortRestaurantsByDistance(restaurants, { latitude, longitude })
        );
    }

    return res.status(200).json(restaurants);
});

// Create a new restaurant
const createRestaurant = asyncWrapper(async (req, res) => {
    const { name, foodType } = req.body;
    const latitude = Number(req.body.latitude);
    const longitude = Number(req.body.longitude);

    if (!name || !foodType) {
        return res.status(400).json({ error: "Name and foodType are required" });
    }
    if (!isValidCoordinate(latitude) || !isValidCoordinate(longitude)) {
        return res.status(400).json({ error: "Latitude and longitude must be valid numbers" });
    }
    
    // create the restaurant on the server with all required fields (using your default image fallback)
    const newRestaurant = await restaurantModel.createRestaurant({
        name: String(name).trim(),
        foodType: String(foodType).trim(),
        latitude,
        longitude,
        ownerEmail: req.user.email,
        image: req.body.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
    });
    
    res.location(`/api/restaurants/${newRestaurant.id}`);
    //  return the full created object so the React component can update smoothly without refresh
    return res.status(201).json(newRestaurant);
});

// Retrieve a specific restaurant by its ID
const getRestaurantById = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const restaurant = await restaurantModel.getRestaurantById(id);
    if (!restaurant) return res.status(404).json({ error: "Restaurant not found" });
    return res.status(200).json(restaurant);
});

// Update an existing restaurant
const updateRestaurant = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    
    if (Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "No data provided for update" });
    }

    const existingRestaurant = await restaurantModel.getRestaurantById(id);
    if (!existingRestaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    if (existingRestaurant.ownerEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied. You can only update your own restaurants." });
    }

    // edit protection: if an empty image is sent in the update, use the default
    const defaultRestImage = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500';
    const updateData = {
        ...req.body,
        // if image was provided but empty, overwrite it with the default. if the field is absent, keep existing value.
        image: req.body.image === "" ? defaultRestImage : (req.body.image || undefined)
    };
    if (updateData.latitude !== undefined) {
        updateData.latitude = Number(updateData.latitude);
        if (!isValidCoordinate(updateData.latitude)) {
            return res.status(400).json({ error: "Latitude must be a valid number" });
        }
    }
    if (updateData.longitude !== undefined) {
        updateData.longitude = Number(updateData.longitude);
        if (!isValidCoordinate(updateData.longitude)) {
            return res.status(400).json({ error: "Longitude must be a valid number" });
        }
    }
    if (updateData.name !== undefined && !String(updateData.name).trim()) {
        return res.status(400).json({ error: "Restaurant name cannot be empty" });
    }
    if (updateData.foodType !== undefined && !String(updateData.foodType).trim()) {
        return res.status(400).json({ error: "foodType cannot be empty" });
    }
    delete updateData.ownerEmail;

    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    const updated = await restaurantModel.updateRestaurant(id, updateData);
    if (!updated) {
        return res.status(404).json({ error: "Restaurant not found" });
    }
    return res.status(204).send();
});

// Delete a restaurant by its ID
const deleteRestaurant = asyncWrapper(async (req, res) => {
    const id = req.params.id;

    const existingRestaurant = await restaurantModel.getRestaurantById(id);
    if (!existingRestaurant) return res.status(404).json({ error: "Restaurant not found" });
    if (existingRestaurant.ownerEmail !== req.user.email) {
        return res.status(403).json({ error: "Access denied. You can only delete your own restaurants." });
    }

    const deleted = await restaurantModel.deleteRestaurant(id);
    if (!deleted) return res.status(404).json({ error: "Restaurant not found" });
    return res.status(204).send();
});

module.exports = { getAllRestaurants, createRestaurant, getRestaurantById, updateRestaurant, deleteRestaurant };
