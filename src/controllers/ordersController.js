const orderModel = require('../models/orderModel');
const asyncWrapper = require('../utils/asyncWrapper');

const getUserOrders = asyncWrapper(async (req, res) => {
    const orders = orderModel.getOrdersByUserId(req.user.userId);
    return res.status(200).json(orders);
});

const createOrder = asyncWrapper(async (req, res) => {
    const orderData = { ...req.body, userId: req.user.userId };
    const newOrder = orderModel.createOrder(orderData);
    res.location(`/api/orders/${newOrder.id}`);
    return res.status(201).send();
});

const getOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const order = orderModel.getOrderById(id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    return res.status(200).json(order);
});

const updateOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const updated = orderModel.updateOrder(id, req.body);
    if (!updated) return res.status(404).json({ error: "Order not found" });
    return res.status(204).send();
});

const deleteOrder = asyncWrapper(async (req, res) => {
    const id = req.params.id;
    const deleted = orderModel.cancelOrder(id);
    if (!deleted) return res.status(404).json({ error: "Order not found" });
    return res.status(204).send();
});

module.exports = { getUserOrders, createOrder, getOrder, updateOrder, deleteOrder };