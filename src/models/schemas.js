
 // WoltProject - Core Data Schemas 
 
// defin each product and its properties
const ProductSchema = {
    id: "number",
    isActive: "boolean",
    restaurantId: "number",
    name: "string",
    description: "string",
    price: "number"
};

// define each user and its properties
const UserSchema = {
    id: "number",
    name: "string",
    email: "string",
    password: "string" 
};

// define each restaurant and its properties
const RestaurantSchema = {
    id: "number",
    name: "string",
    isActive: "boolean",
    address: "string",
    rating: "number",
    isOpen: "boolean"
};

// define each order and its properties
const OrderSchema = {
    id: "number",
    userId: "number",
    restaurantId: "number",
    items: "array of { productId: number, quantity: number }",
    totalAmount: "number",
    status: "string"
};

module.exports = {
     ProductSchema,
     UserSchema,
     RestaurantSchema,
     OrderSchema
};