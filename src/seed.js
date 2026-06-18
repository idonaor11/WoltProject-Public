const restaurantModel = require('./models/restaurantModel');
const productModel = require('./models/productModel');

/**
 * Injects permanent default in-memory data at server startup so the system
 * always has restaurants and menus available to fetch, even before any user
 * has registered or created anything.
 *
 * Data is created through the existing model factory functions
 * (createRestaurant / createProduct) so the auto-incremented `id` and the
 * default `isActive: true` flag stay consistent with user-generated records.
 * Restaurant ids are captured from the returned objects and used to link the
 * matching products, instead of hard-coding ids.
 */
const seedDatabase = () => {
    // Idempotency guard: never seed twice (pass false to include inactive too).
    if (restaurantModel.getAllRestaurants(false).length > 0) {
        return;
    }

    // 🍔 Default restaurant #1 — Burger place
    const burgerPlace = restaurantModel.createRestaurant({
        name: 'Burger House',
        foodType: 'Burgers',
        latitude: 32.0853,
        longitude: 34.8890,
        ownerEmail: 'demo.owner@wolt.com',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
    });

    // 🍕 Default restaurant #2 — Pizza place
    const pizzaPlace = restaurantModel.createRestaurant({
        name: 'Pizza Palace',
        foodType: 'Pizza',
        latitude: 32.0809,
        longitude: 34.8704,
        ownerEmail: 'demo.owner@wolt.com',
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500'
    });

    // 2 default products for the Burger place
    productModel.createProduct({
        restaurantId: burgerPlace.id,
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with melted cheddar, lettuce and tomato',
        price: 45
    });
    productModel.createProduct({
        restaurantId: burgerPlace.id,
        name: 'Double Bacon Burger',
        description: 'Two beef patties, crispy bacon and house sauce',
        price: 62
    });

    // 2 default products for the Pizza place
    productModel.createProduct({
        restaurantId: pizzaPlace.id,
        name: 'Margherita Pizza',
        description: 'Classic tomato sauce, fresh mozzarella and basil',
        price: 48
    });
    productModel.createProduct({
        restaurantId: pizzaPlace.id,
        name: 'Pepperoni Pizza',
        description: 'Loaded with pepperoni and extra mozzarella',
        price: 55
    });

    console.log('🌱 Seeded 2 default restaurants with 2 products each.');
};

module.exports = seedDatabase;
