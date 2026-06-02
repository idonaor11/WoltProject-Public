const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

// import the routes
const restaurantsRoutes = require('./src/routes/restaurantsRoutes');
const productsRoutes = require('./src/routes/productsRoutes');
const ordersRoutes = require('./src/routes/ordersRoutes');
const searchRoutes = require('./src/routes/searchRoutes');

// route for testing the server connection, you can remove it later
app.get('/api/test', (req, res) => {
    res.status(200).json({ message: "WoltProject Web Server is up and running!" });
});

// mount the routes on the app
app.use('/api/restaurants', restaurantsRoutes);
// mount the products, orders and search routes on the app, you can change the path if you want
app.use('/api/restaurants', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/search', searchRoutes);

app.listen(port, () => {
    console.log(`Web server is running on http://localhost:${port}`);
});