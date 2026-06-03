const fs = require('fs');
const path = './data/users.json';
// array to store users in memory
const users = [];

let currentId = 1;

// reload the data from the file to the in-memory array
const loadData = () => {
    try {
        if (fs.existsSync(path)) {
            const data = fs.readFileSync(path, 'utf8');
            users = JSON.parse(data);
            if (users.length > 0) {
                currentId = Math.max(...users.map(u => u.id)) + 1;
            }
        }
    } catch (error) {
        console.error("Error loading users data:", error);
    }
};

// save the in-memory array to the file
const saveData = () => {
    fs.writeFileSync(path, JSON.stringify(users, null, 2));
};

// load the data when the server starts
loadData();

// createuser to add a new user to the in-memory array and return the created user
const createUser = (userData) => {
    const newUser = {
        id: currentId++,
        // spread the userData to include all properties from the input (solidify the user object)
        ...userData 
    };
    
    // save the new user to the in-memory array
    users.push(newUser);
    saveData();
    //return the newly created user
    return newUser;
};

// find user by email
const findUserByEmail = (email) => {
    // search for the user with the given email 
    const user = users.find(u => u.email === email);
    return user || null;
};

const findUserById = (id) => {
    // set id to number if it's a string
    const user = users.find(u => u.id === parseInt(id));
    return user || null;
};

// mark the functions to be exported for use in other parts of the application
module.exports = {
    createUser,
    findUserByEmail,
    findUserById
};