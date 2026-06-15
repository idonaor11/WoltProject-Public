const jwt = require('jsonwebtoken');
const { findUserByEmail, createUser, findUserById } = require('../models/userModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Register a new user
const register = asyncWrapper(async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    const role = req.body.role || 'customer';
    const image = req.body.image;
    const location = req.body.location;

    // 🛡️ בדיקת חובה אך ורק לשדות שקיימים בטופס ה-React שלך
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    } 

    const existingUser = findUserByEmail(email);
    if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
    }

    // 📝 יצירת המשתמש החדש עם השדות המלאים הדרושים למרחקים ותצוגת פרופיל
    const newUser = createUser({ 
        name: email.split('@')[0], // יצירת שם דיפולטיבי מהמייל כדי לא לשבור את ה-userModel של עידו ואנדי
        email, 
        password, 
        role, 
        image: image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', 
        location: location || { latitude: 32.0840, longitude: 34.8878 }
    });

    return res.status(201).json(newUser); 
});

// Authenticate user and generate a JWT token
const login = asyncWrapper(async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    
    // 🛡️ תמיכה כפולה למניעת באגים: תומך גם ב-requestedRole מהטופס וגם ב-role רגיל
    const requestedRole = req.body.requestedRole || req.body.role || 'customer'; 

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = findUserByEmail(email);

    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 🔒 אימות סיסמה מול המידע ששמור בשרת
    if (user.password && user.password !== password) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 🔐 אכיפת מגבלות Session: מניעת כניסת לקוח רגיל כמנהל מסעדה
    if (requestedRole === 'owner' && user.role !== 'owner') {
        return res.status(403).json({ error: '❌ גישה נדחתה: אינך מוגדר במערכת כמנהל מסעדה!' });
    }

    // אם מנהל בחר להתחבר כלקוח רגיל (לא סימן את ה-Checkbox), ננמיך לו את ההרשאה ל-customer בטוקן
    const finalRole = requestedRole === 'customer' ? 'customer' : user.role;

    // 🪙 יצירת טוקן JWT אמיתי המכיל את כל נתוני הפרופיל שקומפוננטת HomeScreen צריכה
    const token = jwt.sign(
        { 
            userId: user.id, 
            email: user.email, 
            role: finalRole,
            image: user.image,
            location: user.location
        }, 
        'super_secret_key',                     
        { expiresIn: '1h' }                    
    );

    return res.status(200).json({ token: token });
});

// Retrieve a user's profile by their ID
const getUserProfile = asyncWrapper(async (req, res) => {
    const userId = req.params.userId;
    const user = findUserById(userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    return res.status(200).json(user);
});

module.exports = { register, getUserProfile, login };


// 🔍 פונקציית דיבאג זמנית לראות את כל המשתמשים בשרת
const getAllUsersDebug = asyncWrapper(async (req, res) => {
    const { users } = require('../models/userModel');
    // נחזיר את המערך כמו שהוא ישירות לדפדפן
    return res.status(200).json(users || []);
});



module.exports = { register, getUserProfile, login, getAllUsersDebug };