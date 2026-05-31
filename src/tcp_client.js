// libraries import
const net = require('net');

// create a new socket client
const client= new net.Socket();

// connect to the server and print a message when connected
client.connect(12345, '127.0.0.1', () => {console.log('Connected to server');


    client.end();
});

client.on('error', (error) =>{console.error("Sorry there was an error with our server. Please try again later.", error.message);})

client.on('close', () => {
    console.log("The connection to the server was closed. You are now disconnected.");
});

