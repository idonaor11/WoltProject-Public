const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        foodType: { type: String, default: '' },
        latitude: { type: Number, default: null },
        longitude: { type: Number, default: null },
        ownerEmail: { type: String, default: '' },
        image: { type: String, default: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500' },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Restaurant = mongoose.models.Restaurant || mongoose.model('Restaurant', restaurantSchema);

const toPublicRestaurant = (doc) => {
    if (!doc) return null;
    const obj = doc.toObject ? doc.toObject() : doc;
    return {
        id: obj._id.toString(),
        name: obj.name,
        foodType: obj.foodType,
        latitude: obj.latitude,
        longitude: obj.longitude,
        ownerEmail: obj.ownerEmail,
        image: obj.image,
        isActive: obj.isActive
    };
};

const createRestaurant = async (restaurantData) => {
    const created = await Restaurant.create({ isActive: true, ...restaurantData });
    return toPublicRestaurant(created);
};

const getAllRestaurants = async (justActiveRestaurants = true) => {
    const query = justActiveRestaurants ? { isActive: true } : {};
    const restaurants = await Restaurant.find(query);
    return restaurants.map(toPublicRestaurant);
};

const getRestaurantById = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const restaurant = await Restaurant.findById(id);
    return toPublicRestaurant(restaurant);
};

const updateRestaurant = async (id, newRestaurantData) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const updated = await Restaurant.findByIdAndUpdate(
        id,
        { $set: newRestaurantData },
        { new: true }
    );
    return toPublicRestaurant(updated);
};

const deleteRestaurant = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return false;
    }
    const updated = await Restaurant.findByIdAndUpdate(
        id,
        { $set: { isActive: false } },
        { new: true }
    );
    return !!updated;
};

module.exports = {
    createRestaurant,
    getAllRestaurants,
    getRestaurantById,
    updateRestaurant,
    deleteRestaurant,
    Restaurant
};
