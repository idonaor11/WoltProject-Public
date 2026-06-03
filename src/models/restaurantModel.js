const fs = require('fs');
const path = './data/restaurants.json';
const restaurant = [];
let currentId = 1;

const loadData = () => {
    try {
        if (fs.existsSync(path)) {
            const data = fs.readFileSync(path, 'utf8');
            restaurant = JSON.parse(data);
            if (restaurant.length > 0) {
                currentId = Math.max(...restaurant.map(r => r.id)) + 1;
            }
        }
    } catch (error) {
        console.error("Error loading restaurants data:", error);
    }
};

const saveData = () => {
    fs.writeFileSync(path, JSON.stringify(restaurant, null, 2));
};

loadData();

const createRestaurant = (restaurantData) => {
    const newRestaurant = {
        id: currentId++,
        isActive: true,
        ...restaurantData
    };
    restaurant.push(newRestaurant);
    saveData();
    return newRestaurant;
};

// the user will se only activ restaurants but as the admimin I can choose to see all of them (if I enter false)
const getAllRestaurants = (justActiveRestaurants=true) => {
    if (justActiveRestaurants) {
        return restaurant.filter(r => r.isActive);
    }
    return restaurant;
};

// check if the restaurant exist and return it, if not return null
const getRestaurantById = (id) => {
    return restaurant.find(r => r.id === parseInt(id)) || null;
};

const updateRestaurant = (id, newRestaurantData) => {
    const restaurantIndex = restaurant.findIndex(r => r.id === parseInt(id));
    if (restaurantIndex === -1) {
        return null;
    }
    restaurant[restaurantIndex] = {
        ...restaurant[restaurantIndex],
        ...newRestaurantData
    };
    return restaurant[restaurantIndex];
}

const deleteRestaurant = (id) => {
    const restaurantIndex = restaurant.findIndex(r => r.id === parseInt(id));
    if (restaurantIndex === -1) {
        return false;
    }
    restaurant[restaurantIndex].isActive = false;
    return true;
};

module.exports = {
    createRestaurant,
    getAllRestaurants,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant
};