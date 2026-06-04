# WoltProject

About the Application:
A RESTful Web Server for a food delivery platform, implemented using Node.js and Express. The system provides a backend interface for managing restaurants, product menus, user authentication, and order processing. The server handles logic and data persistence, following an MVC architecture, while clients interact with the system via HTTP requests.

Technical Highlights:
Architecture: Designed with a modular MVC structure, ensuring separation of concerns between controllers, routes, and data models. Adheres to SOLID principles for maintainability and extensibility.

Persistence: Manages system data in-memory, designed for high-performance retrieval and updates.

Authentication: Secure endpoint access managed via JWT, ensuring authorized interaction with user profiles and order services. 

How to Run:
Prerequisites
Important: Docker must be **open and running** (Engine Running) before executing the following commands.

Running with Docker
1. Build the Project: "docker-compose build"
2. Start the Server: "docker-compose up wolt-server"
3. Verify API: Send HTTP requests using curl to http://localhost:3000/api/ to interact with the server.

![Build](Images/build.png)
![Run](Images/run.png)
![Test](Images/test.png) 
![Commends and errors print](Images/example.png) , ![](Images/errorHendle.png)