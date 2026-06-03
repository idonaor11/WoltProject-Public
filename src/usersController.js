const jwt = require('jsonwebtoken');
const { findUserByEmail, createUser, findUserById } = require('./models/userModel');



function register(req, res) {
    const name = req.body.name;
    const email = req.body.email;

    // basic validation if the name or email were not provided.
    if (!name || !email) {
        return res.status(400).json({ error: 'Name or email were not provided' });
    } 
    const existingUser = findUserByEmail(email);

    if (existingUser) {
        // the email is occupied
        return res.status(400).json({ error: 'Email already exists' });
    }
    // create the new user
    const newUser = createUser({ name, email });
     return res.status(201).json(newUser); 
}

function getUserProfile(req, res) {
    const userId = req.params.userId;
    const user = findUserById(userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    return res.status(200).json(user);
}

// when the user wants to login we need to create a jwt token for the user and send it to the user
function login(req, res) {
    const email = req.body.email;

    if (!email) {
        return res.status(400).json({ error: 'Email was not provided' });
    }

    const user = findUserByEmail(email);

    if (!user) {
        return res.status(401).json({ error: 'Invalid email' });
    }

    // The user exists therefore we can create for it a token 
     const token = jwt.sign(
    { userId: user.id, email: user.email }, 
    'super_secret_key',                     
    { expiresIn: '1h' }                    
);


return res.status(200).json({ token: token });
}








module.exports = { register, getUserProfile, login };