# Wolt Project - Food Delivery System

This project is a food ordering system featuring a React-based frontend and a Node.js/Express backend. The system supports user authentication, restaurant menu management, order placement, and dynamic theme switching (Dark/Light mode).

## 🚀 Setup & Installation

This project uses **Docker Compose** to ensure consistent environments across all development machines.

### Prerequisites:

- Docker Desktop installed.
- Git installed.

### Execution Instructions:

1. Clone the repository:

   git clone [https://github.com/AndyTefalet/WoltProject3.git](https://github.com/AndyTefalet/WoltProject3.git)

   cd WoltProject3

   Important:
   The submitted version for Exercise 4 is located on the `mission-4` branch.
   Before running the project, make sure to switch to that branch:

    git checkout mission-4

   Build and run the entire system (Backend + Frontend):
   docker-compose up --build

   Once the build process is complete, access the application at:
   [http://localhost:3000](http://localhost:3000)

   To shut down the containers and clean up resources:
   docker-compose down

## Core Features

User Authentication: Secure registration and login using JWT (JSON Web Token).

Order Management: Browse menus, add items to a cart, and place orders.

Menu Management: Ability to manage restaurant products.

UI/UX: Dynamic Dark/Light theme switching.

Validation: Comprehensive input validation on both client (React) and server (Express) sides.

Authorization: Protected routes ensuring only authenticated users can access specific pages.



## Technology Stack

Frontend: React, React Router (SPA), React Hooks (useState, useRef).

Backend: Node.js, Express.

Infrastructure: Docker, Docker Compose.

Communication: REST API, JWT Authentication.

## MongoDB Foundation (Task 5 - Phase 1)

- Backend persistence was migrated from in-memory arrays to MongoDB using Mongoose.
- API responses keep the `id` field for frontend compatibility.
- Database connection is configured via environment variables:
  - `PORT` (default: `5000`)
  - `MONGO_URI` (default in compose network: `mongodb://mongo:27017/wolt`)
  - `JWT_SECRET` (fallback: `super_secret_key`)

### Run with Docker Compose

```bash
docker compose up --build
```

MongoDB data is persisted in the named volume `mongo-data`.
From host tools like MongoDB Compass, connect to `mongodb://127.0.0.1:27018`.

## Screenshots

### Login Screen

![Login](Images/login.png)

### Register

![Register](Images/register.png)

### Home Screen - Manager

![Home Screen - manager](Images/homem.png)

### Home Screen - Customer

![homeCustomer](Images/homeCustomer.png)

### Restaurant Menu
![menu](Images/menu.png)

### Dark Mode

![Dark Mode](Images/dark.png)

### Add resurant

![Add resurant](Images/addR.png)

### Add Meal

![Add Meal](Images/addM.png)

### My Order History

![My Order History](Images/history.png)

 
