const orderModel = require('../models/orderModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Fetch all orders for the authenticated user
const getUserOrders = asyncWrapper(async (req, res) => {
    const orders = await orderModel.getOrdersByUserId(req.user.userId);
    return res.status(200).json(orders);
});

// Create a new order associated with the user
const createOrder = asyncWrapper(async (req, res) => {
    if (!req.body.restaurantName || !Array.isArray(req.body.items) || req.body.items.length === 0) {
        return res.status(400).json({ error: "restaurantName and at least one item are required" });
    }
    const parsedTotal = Number(req.body.total);
    if (!Number.isFinite(parsedTotal) || parsedTotal < 0) {
        return res.status(400).json({ error: "Order total must be a valid non-negative number" });
    }
    const hasInvalidItem = req.body.items.some((item) =>
        !item ||
        !item.id ||
        !item.name ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0 ||
        !Number.isFinite(Number(item.quantity)) ||
        Number(item.quantity) <= 0
    );
    if (hasInvalidItem) {
        return res.status(400).json({ error: "Each order item must include valid id, name, price and quantity" });
    }

    const orderData = {
        ...req.body,
        userId: req.user.userId,
        userEmail: req.user.email,
        total: parsedTotal,
        items: req.body.items.map((item) => ({
            ...item,
            price: Number(item.price),
            quantity: Number(item.quantity)
        }))
    };
    const newOrder = await orderModel.createOrder(orderData);
    res.location(`/api/orders/${newOrder.id}`);
    return res.status(201).json(newOrder);
});

// Retrieve a specific order by its ID
const getOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const order = await orderModel.getOrderById(id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (order.userId !== req.user.userId) {
        return res.status(403).json({ error: "Access denied. You can only view your own orders." });
    }
    return res.status(200).json(order);
});

// Update an existing order
const updateOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const existingOrder = await orderModel.getOrderById(id);
    if (!existingOrder) return res.status(404).json({ error: "Order not found" });
    if (existingOrder.userId !== req.user.userId) {
        return res.status(403).json({ error: "Access denied. You can only update your own orders." });
    }

    const updated = await orderModel.updateOrder(id, req.body);
    if (!updated) return res.status(404).json({ error: "Order not found" });
    return res.status(204).send();
});

// Cancel an order by its ID
const deleteOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const existingOrder = await orderModel.getOrderById(id);
    if (!existingOrder) return res.status(404).json({ error: "Order not found" });
    if (existingOrder.userId !== req.user.userId) {
        return res.status(403).json({ error: "Access denied. You can only delete your own orders." });
    }

    const deleted = await orderModel.cancelOrder(id);
    if (!deleted) return res.status(404).json({ error: "Order not found" });
    return res.status(204).send();
});

module.exports = { getUserOrders, createOrder, getOrder, updateOrder, deleteOrder };
