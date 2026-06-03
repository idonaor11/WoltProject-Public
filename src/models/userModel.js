// array to store users in memory
const users = [];

let currentId = 1;
// createuser to add a new user to the in-memory array and return the created user
const createUser = (userData) => {
    const newUser = {
        id: currentId++,
        // spread the userData to include all properties from the input (solidify the user object)
        ...userData 
    };
    
    // save the new user to the in-memory array
    users.push(newUser);
    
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