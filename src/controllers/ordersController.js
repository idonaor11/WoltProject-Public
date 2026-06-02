const orderModel = require('../models/orderModel');

const getUserOrders = (req, res) => {
    // req.user.userId חולץ על ידי ה-Middleware מתוך הטוקן
    const orders = orderModel.getOrdersByUserId(req.user.userId);
    return res.status(200).json(orders);
};

const createOrder = (req, res) => {
    // הזרקת מזהה המשתמש לתוך המידע של ההזמנה לפני היצירה
    const orderData = { ...req.body, userId: req.user.userId };
    const newOrder = orderModel.createOrder(orderData);
    
    res.location(`/api/orders/${newOrder.id}`);
    return res.status(201).send();
};

const getOrder = (req, res) => {
    const id = req.params.id;
    const order = orderModel.getOrderById(id);
    
    if (!order) {
        return res.status(404).json({ error: "Order not found" });
    }
    
    return res.status(200).json(order);
};

const updateOrder = (req, res) => {
    const id = req.params.id;
    const updated = orderModel.updateOrder(id, req.body);
    
    if (!updated) {
        return res.status(404).json({ error: "Order not found" });
    }
    
    return res.status(204).send();
};

const deleteOrder = (req, res) => {
    const id = req.params.id;
    // המודל של עידו מבצע "ביטול" במקום מחיקה פיזית, הפעולה עדיין נחשבת DELETE ב-API
    const deleted = orderModel.cancelOrder(id);
    
    if (!deleted) {
         return res.status(404).json({ error: "Order not found" });
    }
    
    return res.status(204).send();
};

module.exports = {
    getUserOrders,
    createOrder,
    getOrder,
    updateOrder,
    deleteOrder
};