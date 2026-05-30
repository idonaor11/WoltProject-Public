const express = require('express');
const app = express();
const port = 3000;

// make sure that the server can read.
app.use(express.json());

// simple test route to verify the server is working
app.get('/api/test', (req, res) => {
    res.status(200).json({ message: "WoltProject Web Server is up and running!" });
});

// initialize the server
app.listen(port, () => {
    console.log(`Web server is running on http://localhost:${port}`);
});