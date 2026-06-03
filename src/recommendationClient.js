// libraries import
const net = require('net');


function reportProductView(productId,userId){
    const command = `VIEW ${userId} ${productId}\n`;

    console.log(command);
    //in order to send the command to the server, we need to create a socket client.
    const client = new net.Socket();
    //connect to the server
    client.connect(12345, 'wolt-server', () => {
      client.write(command);
       //close the connection
       client.end();
      
       
    });

    client.on('error', (error) => {
        console.error("Recommendation Client Error:", error.message);
    });
}



//export the function to be used in other files.
module.exports = { reportProductView };