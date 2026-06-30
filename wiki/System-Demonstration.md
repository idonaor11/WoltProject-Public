# System Demonstration

This page demonstrates the complete workflow of the Wolt Project 3 system, fulfilling the requirements for end-to-end execution, user authentication with input validation, and core CRUD operations.

## 1. Environment Startup (Two-Terminal Setup)
The system execution is divided into two distinct processes to launch the core infrastructure and the mobile client.

**Terminal 1: Core Infrastructure (Docker Compose)**
The backend infrastructure (MongoDB, Node.js Backend, React Web App, and the C++ Recommendation Server) is launched seamlessly using a single command.

**Command Executed:** `docker compose up --build`
![Docker Startup](../Images/wiki_docker_startup.png)
*> **Note to Examiner:** The terminal output above confirms all four tiers, including the `wolt-server` TCP engine, have successfully booted and are connected to the `wolt-network`.*

**Terminal 2: Mobile Application (Expo)**
A second terminal is used exclusively to launch the React Native mobile app via the Expo Metro Bundler, ensuring it connects dynamically to the local network.

**Commands Executed:**
```bash
cd mobile
npx expo start -c
```
![Expo Startup](../Images/wiki_expo_startup.png)

---

## 2. Authentication & Validation
The system enforces strict input validation before allowing registration or login, providing clear visual feedback.

### 2.1 Registration Validation
Users cannot register without meeting validation criteria (e.g., all fields required, password strength). Invalid inputs trigger immediate UI feedback.

![Registration Validation](../Images/wiki_validation_error.png)

### 2.2 Successful Login & Routing
Upon successful authentication, the server issues a JWT, and the frontend dynamically routes the user to their designated dashboard based on their role (`customer` or `owner`).

![Successful Login](../Images/wiki_home_screen.png)

---

## 3. Manager Console: Restaurant & Menu CRUD
Users with the `owner` role have exclusive access to management screens to control their business.

### 3.1 Creating & Editing a Restaurant
Owners can create new restaurants, which are immediately persisted to MongoDB and displayed in the main feed.

![Create Restaurant](../Images/wiki_create_restaurant.png)

### 3.2 Managing the Menu (Products)
Owners can perform full CRUD operations on their menus, adding new products, updating details, or soft-deleting items.

![Menu Management](../Images/wiki_menu_management.png)

---

## 4. Customer Flow: Browsing & Ordering
Customers can interact with the dynamic data served by the backend, powered by the MongoDB persistence layer.

### 4.1 Menu Browsing & Cart Management
Customers view products, adjust quantities, and see a real-time calculated total in their cart before placing an order. Viewing a product here triggers the background TCP socket to the C++ server to log the view for future recommendations.

![Customer Cart](../Images/wiki_customer_cart.png)

### 4.2 Order History
Once an order is submitted (POSTed to the backend), it is permanently recorded. Customers can retrieve their full order history.

![Order History](../Images/wiki_order_history.png)