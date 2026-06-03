const fs = require('fs');
const path = './data/orders.json';
const order = [];
let orderId = 1;

const loadData = () => {
    try {
        if (fs.existsSync(path)) {
            const data = fs.readFileSync(path, 'utf8');
            order = JSON.parse(data);
            if (order.length > 0) {
                orderId = Math.max(...order.map(o => o.id)) + 1;
            }
        }
    } catch (error) {
        console.error("Error loading orders data:", error);
    }
};

const saveData = () => {
    fs.writeFileSync(path, JSON.stringify(order, null, 2));
};

loadData();

// create a new order and add it to the order array, return the created order
const createOrder = (orderData) => {
    const newOrder = {
        id: orderId++,
        status: "good", // initial status of the order is "good"
        ...orderData
    };
    order.push(newOrder);
    saveData();
    return newOrder;
};

const getAllOrders = () => {
    return order;
};

// func that get all orders of a specific user by their userId
const getOrdersByUserId = (userId) => {
    return order.filter(o => o.userId === parseInt(userId));
};

// func that get an order by its id, if not found return null
const getOrderById = (id) => {
    return order.find(o => o.id === parseInt(id)) || null;
};

// func that update an order by its id, if not found return null
const updateOrder = (id, newOrderData) => {
    const index = order.findIndex(o => o.id === parseInt(id));
    // if the order is not found or already canceled, return null
    if (index === -1 || order[index].status === "canceled") {
        return null;
    }
    order[index] = {
        ...order[index],
        ...newOrderData
    };
    return order[index];
};

// func that cancel an order by its id, if not found return false
const cancelOrder = (id) => {
    const orderToCancel = getOrderById(id);
    // if the order is not found or already canceled, return false
    if (!orderToCancel || orderToCancel.status === "canceled") {
        return false;
    }
    // change the status of the order to "canceled"
    orderToCancel.status = "canceled";
    return true;
};

module.exports = {
    createOrder,
    getAllOrders,
    getOrdersByUserId,
    getOrderById,
    updateOrder,
    cancelOrder
};