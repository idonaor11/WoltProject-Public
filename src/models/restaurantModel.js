const restaurant = [];
let currentId = 1;

const createRestaurant = (restaurantData) => {
    const newRestaurant = {
        id: currentId++,
        isActive: true,
        ...restaurantData
    };
    restaurant.push(newRestaurant);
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
    restaurants[restaurantIndex] = {
        ...restaurants[restaurantIndex],
        ...newRestaurantData
    };
    return restaurants[restaurantIndex];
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