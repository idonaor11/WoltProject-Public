const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        password: { type: String, required: true },
        role: { type: String, default: 'customer' },
        image: { type: String, default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' },
        location: {
            latitude: { type: Number, default: 32.0840 },
            longitude: { type: Number, default: 34.8878 }
        }
    },
    { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

const toPublicUser = (doc) => {
    if (!doc) return null;
    const obj = doc.toObject ? doc.toObject() : doc;
    return {
        id: obj._id.toString(),
        name: obj.name,
        email: obj.email,
        password: obj.password,
        role: obj.role,
        image: obj.image,
        location: obj.location
    };
};

const createUser = async (userData) => {
    const created = await User.create(userData);
    return toPublicUser(created);
};

const findUserByEmail = async (email) => {
    const user = await User.findOne({ email: String(email).toLowerCase() });
    return toPublicUser(user);
};

const findUserByName = async (name) => {
    const user = await User.findOne({ name: String(name).trim() });
    return toPublicUser(user);
};

const findUserById = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const user = await User.findById(id);
    return toPublicUser(user);
};

const getAllUsers = async () => {
    const users = await User.find({});
    return users.map(toPublicUser);
};

module.exports = {
    createUser,
    findUserByEmail,
    findUserByName,
    findUserById,
    getAllUsers,
    User
};
