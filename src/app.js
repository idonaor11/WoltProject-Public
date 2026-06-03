const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());

// import the routes
const usersRoutes = require('./routes/usersRoutes'); 
const restaurantsRoutes = require('./routes/restaurantsRoutes');
const productsRoutes = require('./routes/productsRoutes');
const ordersRoutes = require('./routes/ordersRoutes');
const searchRoutes = require('./routes/searchRoutes');

app.get('/api/test', (req, res) => {
    res.status(200).json({ message: "WoltProject Web Server is up and running!" });
});

// mount the routes
app.use('/api/users', usersRoutes); 
app.use('/api/restaurants', restaurantsRoutes);
app.use('/api/products', productsRoutes); 
app.use('/api/orders', ordersRoutes);
app.use('/api/search', searchRoutes);

// --- ה-Middleware לטיפול ב-404 בפורמט JSON ---
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
});

app.listen(port, () => {
    console.log(`Web server is running on http://localhost:${port}`);
});