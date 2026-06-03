const jwt = require('jsonwebtoken');


function protectedRoute(req, res, next) {
    console.log("Checking Token ");

    const authHeader = req.headers['authorization'];
    // extract the token from the request header (The token suppose to be there its the standart in web)
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.status(401).json({ error: "Access denied. No token available." });
    }
     // we use try and catch because verify can crash our site 
    try {
        const realData = jwt.verify(token, 'super_secret_key');
        req.user = realData;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid token." });
    }
}











module.exports = { protectedRoute};