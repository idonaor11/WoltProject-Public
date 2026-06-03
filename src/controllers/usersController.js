const jwt = require('jsonwebtoken');
const { findUserByEmail, createUser, findUserById } = require('../models/userModel');
const asyncWrapper = require('../utils/asyncWrapper');

// Register a new user
const register = asyncWrapper(async (req, res) => {
    const name = req.body.name;
    const email = req.body.email;

    if (!name || !email) {
        return res.status(400).json({ error: 'Name or email were not provided' });
    } 
    const existingUser = findUserByEmail(email);

    if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    const newUser = createUser({ name, email });
    return res.status(201).json(newUser); 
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

// Authenticate user and generate a JWT token
const login = asyncWrapper(async (req, res) => {
    const email = req.body.email;

    if (!email) {
        return res.status(400).json({ error: 'Email was not provided' });
    }

    const user = findUserByEmail(email);

    if (!user) {
        return res.status(401).json({ error: 'Invalid email' });
    }

    const token = jwt.sign(
        { userId: user.id, email: user.email }, 
        'super_secret_key',                     
        { expiresIn: '1h' }                    
    );

    return res.status(200).json({ token: token });
});

module.exports = { register, getUserProfile, login };