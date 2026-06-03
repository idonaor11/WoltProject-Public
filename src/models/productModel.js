const fs = require('fs');
const path = './data/products.json';
const product = [];
let currentId = 1;

const loadData = () => {
    try {
        if (fs.existsSync(path)) {
            const data = fs.readFileSync(path, 'utf8');
            product = JSON.parse(data);
            if (product.length > 0) {
                currentId = Math.max(...product.map(p => p.id)) + 1;
            }
        }
    } catch (error) {
        console.error("Error loading products data:", error);
    }
};

const saveData = () => {
    fs.writeFileSync(path, JSON.stringify(product, null, 2));
};

loadData();

const createProduct = (productData) => {
    const newProduct = {
        id: currentId++,
        isActive: true,
        ...productData
    };
    product.push(newProduct);
    saveData();
    return newProduct;
};

// the user will see only active products but as the administrator can choose to see all of them (if enter false)
const getProductByRestaurantId = (restaurantId, justActiveProducts=true) => {
    let restaurantProducts = product.filter(p => p.restaurantId === parseInt(restaurantId));
    
    if (justActiveProducts) {
        restaurantProducts = restaurantProducts.filter(p => p.isActive);
    }
    
    return restaurantProducts;
};

const getProductById = (id) => {
    return product.find(p => p.id === parseInt(id)) || null;
};

// get all the product.
const getAllProducts = (justActiveProducts=true) => {
    if (justActiveProducts) {
        return product.filter(p => p.isActive);
    }
    return product;
};

const updateProduct = (id, newProductData) => {
    const productIndex = product.findIndex(p => p.id === parseInt(id));
    if (productIndex === -1) {
        return null;
    }
    product[productIndex] = {
        ...product[productIndex],
        ...newProductData
    };
    return product[productIndex];
};

const deleteProduct = (id) => {
    const productIndex = product.findIndex(p => p.id === parseInt(id));
    if (productIndex === -1) {
        return false;
    }
    product[productIndex].isActive = false;
    return true;
};

module.exports = {
    createProduct,
    getProductByRestaurantId,
    getProductById,
    getAllProducts,
    updateProduct,
    deleteProduct
};  
