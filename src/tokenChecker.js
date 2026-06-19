const jwt = require('jsonwebtoken');

function protectedRoute(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Access denied. No token available." });
    }

    try {
        const realData = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key');
        req.user = realData;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid token." });
    }
}

function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(401).json({ error: "Access denied. No user context available." });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: "Access denied. Insufficient permissions." });
        }
        next();
    };
}

module.exports = { protectedRoute, requireRole };
