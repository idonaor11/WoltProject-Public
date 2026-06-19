const orderModel = require('../models/orderModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Fetch all orders for the authenticated user
const getUserOrders = asyncWrapper(async (req, res) => {
    const orders = orderModel.getOrdersByUserId(req.user.userId);
    return res.status(200).json(orders);
});

// Create a new order associated with the user
const createOrder = asyncWrapper(async (req, res) => {
    const orderData = { ...req.body, userId: req.user.userId };
    const newOrder = orderModel.createOrder(orderData);
    res.location(`/api/orders/${newOrder.id}`);
    return res.status(201).json(newOrder);
});

// Retrieve a specific order by its ID
const getOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const order = orderModel.getOrderById(id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    return res.status(200).json(order);
});

// Update an existing order
const updateOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const updated = orderModel.updateOrder(id, req.body);
    if (!updated) return res.status(404).json({ error: "Order not found" });
    return res.status(204).send();
});

// Cancel an order by its ID
const deleteOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const deleted = orderModel.cancelOrder(id);
    if (!deleted) return res.status(404).json({ error: "Order not found" });
    return res.status(204).send();
});

module.exports = { getUserOrders, createOrder, getOrder, updateOrder, deleteOrder };