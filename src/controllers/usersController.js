const jwt = require('jsonwebtoken');
const { findUserByEmail, findUserByName, createUser, findUserById, getAllUsers } = require('../models/userModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Register a new user
const register = asyncWrapper(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    const role = req.body.role || 'customer';
    const image = req.body.image;
    const location = req.body.location;
    const name = req.body.name;

    if (!email || !password || !name) {
        return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
    }

    //  create the new user with all required fields for distance calculation and profile display
    const newUser = await createUser({ 
        name,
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
    const loginIdentifier = String(req.body.email || req.body.username || '').trim();
    const password = req.body.password;
    
    // dual compatibility for bug prevention: support both requestedRole from the form and role field
    const requestedRole = req.body.requestedRole || req.body.role || 'customer'; 

    if (!loginIdentifier || !password) {
        return res.status(400).json({ error: 'Username/email and password are required' });
    }

    let user = await findUserByEmail(loginIdentifier);
    if (!user) {
        user = await findUserByName(loginIdentifier);
    }

    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    // validate password against the server-stored record
    if (user.password && user.password !== password) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    // enforce session constraints: prevent a normal customer from logging in as an owner
    if (requestedRole === 'owner' && user.role !== 'owner') {
        return res.status(403).json({ error: '❌ Access denied: you are not registered as a restaurant owner!' });
    }

    // if an owner chose to log in as a regular customer (didn't check the checkbox), downgrade the token role to customer
    const finalRole = requestedRole === 'customer' ? 'customer' : user.role;

    //  create a real JWT token containing all the profile data HomeScreen needs
    const token = jwt.sign(
        { 
            userId: user.id, 
            email: user.email,
            name: user.name,
            role: finalRole,
            image: user.image,
            location: user.location
        }, 
        process.env.JWT_SECRET || 'super_secret_key',
        { expiresIn: '1h' }                    
    );

    return res.status(200).json({ token: token });
});

// Retrieve a user's profile by their ID
const getUserProfile = asyncWrapper(async (req, res) => {
    const userId = req.params.userId;
    const user = await findUserById(userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    return res.status(200).json(user);
});

// temporary debug endpoint to view all users on the server
const getAllUsersDebug = asyncWrapper(async (req, res) => {
    const users = await getAllUsers();
    return res.status(200).json(users);
});



module.exports = { register, getUserProfile, login, getAllUsersDebug };
