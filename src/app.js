const express = require('express');
const cors = require('cors'); // יבוא חבילת CORS למניעת חסימות דפדפן
const app = express();
const port = 5000; // שינוי הפורט ל-5000 כדי למנוע התנגשות עם שרת ה-React

// הפעלת ה-CORS שמאפשר ל-React (מכל פורט) לגשת ל-API של השרת
app.use(cors());

// התיקון הקריטי: הגדלת מגבלת המשקל ל-10MB כדי לאפשר תמונות Base64
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// import the routes
const usersRoutes = require('./routes/usersRoutes'); 
const restaurantsRoutes = require('./routes/restaurantsRoutes');
const productsRoutes = require('./routes/productsRoutes');
const ordersRoutes = require('./routes/ordersRoutes');
const searchRoutes = require('./routes/searchRoutes');

// Default in-memory data seeder (runs once at startup)
const seedDatabase = require('./seed');

app.get('/api/test', (req, res) => {
    res.status(200).json({ message: "WoltProject Web Server is up and running on port 5000!" });
});

// mount the routes
app.use('/api/users', usersRoutes); 
app.use('/api/restaurants', restaurantsRoutes);
app.use('/api/products', productsRoutes); 
app.use('/api/orders', ordersRoutes);
app.use('/api/search', searchRoutes);

// Handle 404 errors for undefined routes
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
});

// Populate the in-memory store with default restaurants and products
seedDatabase();

// 🛑 השינוי היחיד לדוקר: הוספת '0.0.0.0' כדי שהשרת יהיה פתוח לרשת הפנימית
app.listen(port, '0.0.0.0', () => {
    console.log(`Web server is running on http://localhost:${port}`);
});