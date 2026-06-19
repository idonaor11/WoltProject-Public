const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
        name: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        price: { type: Number, default: 0 },
        image: { type: String, default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500' },
        isActive: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

const toPublicProduct = (doc) => {
    if (!doc) return null;
    const obj = doc.toObject ? doc.toObject() : doc;
    return {
        id: obj._id.toString(),
        restaurantId: obj.restaurantId.toString(),
        name: obj.name,
        description: obj.description,
        price: obj.price,
        image: obj.image,
        isActive: obj.isActive
    };
};

const createProduct = async (productData) => {
    const created = await Product.create({
        isActive: true,
        ...productData
    });
    return toPublicProduct(created);
};

const getProductByRestaurantId = async (restaurantId, justActiveProducts = true) => {
    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
        return [];
    }
    const query = {
        restaurantId: new mongoose.Types.ObjectId(restaurantId)
    };
    if (justActiveProducts) {
        query.isActive = true;
    }
    const products = await Product.find(query);
    return products.map(toPublicProduct);
};

const getProductById = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const product = await Product.findById(id);
    return toPublicProduct(product);
};

const getAllProducts = async (justActiveProducts = true) => {
    const query = justActiveProducts ? { isActive: true } : {};
    const products = await Product.find(query);
    return products.map(toPublicProduct);
};

const updateProduct = async (id, newProductData) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const updated = await Product.findByIdAndUpdate(
        id,
        { $set: newProductData },
        { new: true }
    );
    return toPublicProduct(updated);
};

const deleteProduct = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return false;
    }
    const updated = await Product.findByIdAndUpdate(
        id,
        { $set: { isActive: false } },
        { new: true }
    );
    return !!updated;
};

module.exports = {
    createProduct,
    getProductByRestaurantId,
    getProductById,
    getAllProducts,
    updateProduct,
    deleteProduct,
    Product
};
