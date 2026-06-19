const restaurantModel = require('./models/restaurantModel');
const productModel = require('./models/productModel');

/**
 * Seeds default restaurants and products once on startup.
 * The operation is idempotent and skips seeding if restaurants already exist.
 */
const seedDatabase = async () => {
    const existingRestaurants = await restaurantModel.getAllRestaurants(false);
    if (existingRestaurants.length > 0) {
        return;
    }

    const burgerPlace = await restaurantModel.createRestaurant({
        name: 'Burger House',
        foodType: 'Burgers',
        latitude: 32.0853,
        longitude: 34.8890,
        ownerEmail: 'demo.owner@wolt.com',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
    });

    const pizzaPlace = await restaurantModel.createRestaurant({
        name: 'Pizza Palace',
        foodType: 'Pizza',
        latitude: 32.0809,
        longitude: 34.8704,
        ownerEmail: 'demo.owner@wolt.com',
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500'
    });

    await productModel.createProduct({
        restaurantId: burgerPlace.id,
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with melted cheddar, lettuce and tomato',
        price: 45
    });

    await productModel.createProduct({
        restaurantId: burgerPlace.id,
        name: 'Double Bacon Burger',
        description: 'Two beef patties, crispy bacon and house sauce',
        price: 62
    });

    await productModel.createProduct({
        restaurantId: pizzaPlace.id,
        name: 'Margherita Pizza',
        description: 'Classic tomato sauce, fresh mozzarella and basil',
        price: 48
    });

    await productModel.createProduct({
        restaurantId: pizzaPlace.id,
        name: 'Pepperoni Pizza',
        description: 'Loaded with pepperoni and extra mozzarella',
        price: 55
    });
};

module.exports = seedDatabase;
