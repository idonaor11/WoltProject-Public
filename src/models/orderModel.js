const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
    {
        id: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 }
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        userId: { type: String, required: true },
        userEmail: { type: String, default: '' },
        restaurantName: { type: String, required: true },
        total: { type: Number, required: true },
        items: { type: [orderItemSchema], default: [] },
        date: { type: String, default: () => new Date().toLocaleString('en-GB') },
        status: { type: String, default: 'good' }
    },
    { timestamps: true }
);

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

const formatOrderDate = (value) => new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
});

const getDateFromObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    return new mongoose.Types.ObjectId(id).getTimestamp();
};

const toPublicOrder = (doc) => {
    if (!doc) return null;
    const obj = doc.toObject ? doc.toObject() : doc;
    const fallbackDate = obj.createdAt || getDateFromObjectId(obj._id);
    return {
        id: obj._id.toString(),
        userId: obj.userId,
        userEmail: obj.userEmail,
        restaurantName: obj.restaurantName,
        total: obj.total,
        items: obj.items,
        date: obj.date || (fallbackDate ? formatOrderDate(fallbackDate) : ''),
        createdAt: obj.createdAt,
        status: obj.status
    };
};

const createOrder = async (orderData) => {
    const created = await Order.create({
        status: 'good',
        date: formatOrderDate(new Date()),
        ...orderData
    });
    return toPublicOrder(created);
};

const getAllOrders = async () => {
    const orders = await Order.find({});
    return orders.map(toPublicOrder);
};

const getOrdersByUserId = async (userId) => {
    const orders = await Order.find({ userId: String(userId) });
    return orders.map(toPublicOrder);
};

const getOrderById = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const order = await Order.findById(id);
    return toPublicOrder(order);
};

const updateOrder = async (id, newOrderData) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return null;
    }
    const current = await Order.findById(id);
    if (!current || current.status === 'canceled') {
        return null;
    }
    const updated = await Order.findByIdAndUpdate(
        id,
        { $set: newOrderData },
        { new: true }
    );
    return toPublicOrder(updated);
};

const cancelOrder = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return false;
    }
    const current = await Order.findById(id);
    if (!current || current.status === 'canceled') {
        return false;
    }
    await Order.findByIdAndUpdate(id, { $set: { status: 'canceled' } });
    return true;
};

module.exports = {
    createOrder,
    getAllOrders,
    getOrdersByUserId,
    getOrderById,
    updateOrder,
    cancelOrder,
    Order
};
