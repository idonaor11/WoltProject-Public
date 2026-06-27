# Wolt Project 3 — Distributed Food‑Delivery & Recommendation System

A four‑tier food‑ordering platform built as an academic systems project. It combines a
low‑level **C++ TCP recommendation engine**, a **Node.js / Express MVC backend** backed by
**MongoDB**, a **React** single‑page web client, and a **React Native (Expo)** mobile app.

> **Authors:** Ilay Helfgott · Andashaw Tefalet · Ido Naor
> **Repository:** https://github.com/AndyTefalet/WoltProject3.git

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Docker & Execution](#2-docker--execution)
3. [C++ Recommendation Server](#3-c-recommendation-server)
4. [Node.js Backend (REST API)](#4-nodejs-backend-rest-api)
5. [Database (MongoDB) Schemas](#5-database-mongodb-schemas)
6. [Frontends — Web & Mobile](#6-frontends--web--mobile)
7. [Core Features](#7-core-features)
8. [Screenshots](#8-screenshots)

For deeper, per‑component documentation see the **[GitHub Wiki](#wiki)** (mirrored under `wiki/` in this repo).

---

## 1. Architecture Overview

The system is composed of **four independent components** that communicate over two protocols
(HTTP/REST and a raw TCP line protocol):

```
┌──────────────────┐        ┌──────────────────┐
│  React Web App   │        │ React Native App │
│  (client/, :3000)│        │  (mobile/, Expo) │
└────────┬─────────┘        └─────────┬────────┘
         │  HTTP / REST (JSON, JWT Bearer)        │
         └───────────────┬───────────────────────┘
                         ▼
              ┌────────────────────────┐        Mongoose
              │  Node.js / Express MVC │◀───────────────────┐
              │  Backend  (src/, :5000)│                    │
              └───────┬────────────────┘             ┌──────▼──────┐
                      │ raw TCP, port 12345          │  MongoDB    │
                      │ (line protocol "VIEW u p\n") │  (:27017)   │
                      ▼                              └─────────────┘
            ┌──────────────────────────┐
            │ C++ TCP Recommendation   │
            │ Server (wolt_app, :12345)│
            └──────────────────────────┘
```

| Component | Location | Tech | Port | Responsibility |
|-----------|----------|------|------|----------------|
| **C++ TCP Recommendation Server** | `src/` (`main.cpp`, `CLI_Andy/`, `RecommandCmake/`, `storage/`) | C++17, POSIX sockets, GoogleTest | `12345` | Collaborative‑filtering recommendation engine. Accepts newline‑delimited text commands over a TCP socket, persists user→product view history to a flat file, returns recommended product IDs. Runs as the `wolt-server` Compose service. |
| **Node.js / Express Backend** | `src/` (`app.js`, `routes/`, `controllers/`, `models/`) | Node 20, Express 5, Mongoose 8, JWT | `5000` | REST API, authentication/authorization, business logic, MongoDB persistence. Acts as a **TCP client** to the C++ server to report product views. |
| **React Web App** | `client/` | React, React Router, Fetch API | `3000` | SPA for customers and restaurant owners (browse, order, manage menus). |
| **React Native Mobile App** | `mobile/` | Expo 54, React Native 0.81, React Navigation 7 | Expo dev server | Native iOS/Android/web client with the same feature set as the web app. |

### How they communicate

- **Frontends → Backend:** HTTP/REST with JSON bodies. Authenticated requests carry a JWT in the
  `Authorization: Bearer <token>` header. The web app hardcodes `http://localhost:5000`; the mobile
  app resolves the base URL from `EXPO_PUBLIC_API_URL` (or a fallback LAN IP).
- **Backend → C++ Server:** A raw TCP socket. When an authenticated user fetches a product
  (`GET /api/restaurants/:id/products/:pId`), the backend opens a socket to the C++ server and
  writes a single line `VIEW <userId> <productId>\n` to log the view for future recommendations
  (`src/recommendationClient.js`).
- **Backend → MongoDB:** via Mongoose using the `MONGO_URI` connection string.

All four tiers are launched together by a single `docker compose up --build`: the C++ server runs as
the `wolt-server` service and the backend reaches it by that hostname on the shared `wolt-network`.
View‑reporting is fire‑and‑forget, so the backend remains responsive even if a recommendation request
momentarily fails.

---

## 2. Docker & Execution

The project ships **four Dockerfiles** and one `docker-compose.yml`.

| File | Builds | Base image | Exposes |
|------|--------|-----------|---------|
| `Dockerfile` | C++ recommendation server (`wolt_app`) — multi‑stage build with CMake | `ubuntu:22.04` | `12345` |
| `Dockerfile.node` | Express backend | `node:20-alpine` | `5000` |
| `Dockerfile.web` | React web client | `node:20-alpine` | `3000` |

### 2.1 Run the entire system with one command

A single `docker compose up --build` builds and launches the **full four‑tier stack** — MongoDB, the
C++ recommendation server, the Node backend, and the React web frontend:

```bash
# 1. Clone and enter the repo
git clone https://github.com/AndyTefalet/WoltProject3.git
cd WoltProject3

# 2. Build and start the entire 4-tier stack
#    (Mongo + C++ recommendation server + Node backend + web frontend)
docker compose up --build

# 3. Open the web app
#    http://localhost:3000        (React web client)
#    http://localhost:5000/api/test (backend health check)

# 4. Shut down and remove containers/network
docker compose down
```

Compose service map (`docker-compose.yml`):

| Service | Container | Host → Container ports | Notes |
|---------|-----------|------------------------|-------|
| `mongo` | `wolt_mongo_container` | `27018 → 27017` | Data persisted in the named volume `mongo-data`. Connect host tools (e.g. Compass) to `mongodb://127.0.0.1:27018`. |
| `wolt-server` | `wolt_server_container` | `12345 → 12345` | C++ recommendation engine, built from the root `Dockerfile`. The backend reaches it by the hostname `wolt-server`. |
| `backend` | `wolt_backend_container` | `5000 → 5000` | Env: `PORT=5000`, `MONGO_URI=mongodb://mongo:27017/wolt`, `JWT_SECRET=super_secret_key`. Depends on `mongo` and `wolt-server`. |
| `frontend` | `wolt_frontend_container` | `3000 → 3000` | Depends on `backend`. |

All services share the `wolt-network` bridge network.

### 2.2 Environment variables

`.env.example` (for running the backend outside Docker):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27018/wolt
JWT_SECRET=super_secret_key
```

Inside the Compose network the backend uses `mongodb://mongo:27017/wolt` instead.

### 2.3 The C++ server under Compose

No separate step is required — the C++ recommendation server is a first‑class Compose service
(`wolt-server`, built from the root `Dockerfile`) and starts automatically with
`docker compose up --build`. On startup it logs:

```
Wolt TCP Server is running and listening on port 12345...
```

The backend reaches it at `wolt-server:12345` over the shared `wolt-network`. Port `12345` is also
published to the host for debugging (e.g. `nc localhost 12345`). The section below is only for
building/testing the C++ module in isolation during development.

### 2.4 Building / testing the C++ server locally (no Docker)

```bash
mkdir build && cd build
cmake ..
make -j$(nproc)

./wolt_app 12345     # run the TCP server on port 12345
./runTests           # run the GoogleTest suite (parser + recommender)
```

### 2.5 Running the mobile app

```bash
cd mobile
npm install
# point the app at your machine's LAN IP so a phone/emulator can reach the backend
EXPO_PUBLIC_API_URL=http://<your-LAN-ip>:5000 npx expo start
```

---

## 3. C++ Recommendation Server

A single‑threaded, iterative TCP server (`src/main.cpp`) that accepts newline‑delimited commands,
runs a collaborative‑filtering algorithm, and persists user view history to `data/users.txt`.

### 3.1 Supported TCP commands

Commands are case‑insensitive on the verb and terminated by `\n` (a trailing `\r` is stripped).
The server replies with a status line followed by `\n`.

| Command | Arguments | Purpose | Response |
|---------|-----------|---------|----------|
| `POST` | `<userId> <productId1> <productId2> …` | Create a new user with an initial set of viewed products. Fails if the user already exists. | `201 Created` / `404 Not Found` / `400 Bad Request` |
| `PATCH` | `<userId> <productId1> <productId2> …` | Append product views to an existing user (de‑duplicated). | `204 No Content` / `404` / `400` |
| `DELETE` | `<userId> <productId1> <productId2> …` | Remove the listed products from a user's history (all must exist). | `204 No Content` / `404` / `400` |
| `GET` | `<userId> <productId>` | Return the recommendation list for a user given a "just‑viewed" product. | `200 Ok` + a space‑separated list of up to 10 product IDs |
| `help` | *(none)* | List the supported commands and their argument syntax. | Usage text |

Malformed input (unknown verb, missing/empty arguments, non‑integer IDs, stray tokens, embedded
tabs) yields `400 Bad Request`. The backend uses the informal `VIEW <userId> <productId>` line in
`recommendationClient.js` to report views — note this maps to the same socket/protocol surface.

### 3.2 The recommendation algorithm

Item‑agnostic **user‑based collaborative filtering** (`RecommandCmake/RecommendLogicAlgo.cpp`):

1. **Similarity** (`calcSimu`) — for the target user, count how many products each other user shares
   with them; users with zero overlap are dropped.
2. **Relevance** (`calcRele`) — among similar users who viewed the just‑seen `productId`, accumulate
   their *other* products weighted by similarity score, excluding products the target already saw.
3. **Ranking** (`calcList`) — sort candidates by relevance (descending), tie‑break by product ID
   (ascending), and return the top 10.

### 3.3 Architectural decisions (SOLID & TDD)

- **Single Responsibility / Command pattern:** Every verb is its own class (`PostCommand`,
  `GetCommand`, `PatchCommand`, `DeleteCommand`, `HelpCommand`, `StatusResponseCommand`) implementing
  the abstract `Command` interface (`getName()` + `execute()`). `CommandParser` only parses;
  `AndyCLI` only orchestrates execution and captures the output stream.
- **Open/Closed:** New commands are added by creating a new `Command` subclass and a parser branch —
  existing classes are not modified.
- **Liskov / Interface Segregation:** Small, focused interfaces. `InterfaceRecommender` exposes only
  `recommend()`; `InterfaceDataProvider` exposes only read access (`getAllUserIds`,
  `getProductsByUserId`, `getFullDatabase`); `IUserStorage` adds the mutating storage operations.
- **Dependency Inversion:** High‑level modules depend on abstractions. `RecommendLogicAlgo` takes an
  `InterfaceDataProvider&`; `CommandParser` takes an `IUserStorage&` and an `InterfaceRecommender&`.
  Concrete `FileStorage` is injected at the top level in `main.cpp`.
- **TDD:** Logic was developed against GoogleTest suites — `tests/parser_test.cpp` (command parsing)
  and `src/RecommandCmake/recommender_test.cpp` (the algorithm, using `MockDataProvider.h` to isolate
  the engine from disk I/O). The build wires these into a dedicated `runTests` target (see
  `CMakeLists.txt`).

### 3.4 Module / build layout

`CMakeLists.txt` composes three static libraries that the `wolt_app` executable links against:

- `StorageLib` (`src/storage/`) — `FileStorage` flat‑file persistence (`data/users.txt`, `id:p1,p2`).
- `RecommenderLib` (`src/RecommandCmake/`) — the recommendation algorithm.
- `CLILib` (`src/CLI_Andy/`) — the command parser, CLI orchestrator, and command classes.

---

## 4. Node.js Backend (REST API)

An Express 5 application following the **MVC** pattern: `routes/` → `controllers/` → `models/`
(Mongoose). Bootstrapped in `src/app.js`, which connects to MongoDB, runs an idempotent seeder
(`src/seed.js`), and listens on `0.0.0.0:5000`.

### 4.1 REST API routes

Base URL: `http://localhost:5000`. 🔒 = requires JWT (`protectedRoute`); 👑 = requires `owner` role.

#### Health
| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/test` | Liveness/health check. |

#### Users & Auth — `src/routes/usersRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/users` | Register a new user (default route). |
| `POST` | `/api/users/register` | Register a new user (explicit). |
| `POST` | `/api/users/login` | Authenticate and return a JWT. |
| `GET` | `/api/users/debug-users` | Debug: list all users. |
| `GET` | `/api/users/:userId` | Get a user's public profile by ID. |

#### Tokens — `src/routes/tokensRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/tokens` | Assignment‑shaped login alias (reuses the `login` controller). |

#### Restaurants — `src/routes/restaurantsRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/restaurants` | List all active restaurants. |
| `POST` | `/api/restaurants` | 🔒👑 Create a restaurant. |
| `GET` | `/api/restaurants/:id` | Get a restaurant by ID. |
| `PATCH` | `/api/restaurants/:id` | 🔒👑 Update a restaurant. |
| `DELETE` | `/api/restaurants/:id` | 🔒👑 Soft‑delete (sets `isActive=false`). |

#### Products — `src/routes/productsRoutes.js` (mounted at both `/api/products` and `/api/restaurants`)
| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/restaurants/:id/products` | List active products for a restaurant. |
| `POST` | `/api/restaurants/:id/products` | 🔒👑 Create a product (owner‑of‑restaurant enforced). |
| `GET` | `/api/restaurants/:id/products/:pId` | 🔒 Get a product **and report the view to the C++ server**. |
| `PATCH` | `/api/restaurants/:id/products/:pId` | 🔒👑 Update a product. |
| `DELETE` | `/api/restaurants/:id/products/:pId` | 🔒👑 Soft‑delete a product. |

> The same router is also mounted under `/api/products/...`, so `/api/products/:id/products` works too
> (this is the path the frontends actually call).

#### Orders — `src/routes/ordersRoutes.js` (all 🔒)
| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/orders` | List the authenticated user's orders. |
| `POST` | `/api/orders` | Create an order. |
| `GET` | `/api/orders/:id` | Get one order. |
| `PATCH` | `/api/orders/:id` | Update an order (blocked once canceled). |
| `DELETE` | `/api/orders/:id` | Cancel an order (soft cancel → `status='canceled'`). |

#### Search — `src/routes/searchRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/search/:query` | Search restaurants/products by query string. |

### 4.2 Authentication & authorization

`src/tokenChecker.js` provides two middlewares:
- `protectedRoute` — verifies the `Authorization: Bearer <token>` JWT with `JWT_SECRET` and attaches
  the decoded payload to `req.user`; returns `401` if missing/invalid.
- `requireRole(...roles)` — returns `403` unless `req.user.role` is in the allowed set (used with
  `'owner'` for restaurant/product mutations).

### 4.3 Where the backend opens the TCP socket

`src/recommendationClient.js` is the single integration point with the C++ server:

```js
// src/recommendationClient.js
const net = require('net');
function reportProductView(productId, userId) {
  const command = `VIEW ${userId} ${productId}\n`;
  const client = new net.Socket();
  client.connect(12345, 'wolt-server', () => {   // host: wolt-server, port: 12345
    client.write(command);
    client.end();
  });
  client.on('error', (e) => console.error('Recommendation Client Error:', e.message));
}
```

It is invoked from `productsController.getProduct` (`src/controllers/productsController.js`) whenever
an authenticated user fetches a single product:

```js
if (req.user && req.user.userId) {
  recommendationClient.reportProductView(pId, req.user.userId);
}
```

`src/tcp_client.js` is a small standalone connectivity probe (connects to `127.0.0.1:12345` and exits).

### 4.4 Default seed data

On first startup (empty DB), `src/seed.js` inserts two demo restaurants owned by
`demo.owner@wolt.com` — *Burger House* and *Pizza Palace* — each with two products.

---

## 5. Database (MongoDB) Schemas

Persistence uses **Mongoose 8**. Connection is established in `src/config/db.js` from `MONGO_URI`.
Every model exposes a `toPublic*` mapper that renames `_id → id` (string) for frontend compatibility.
All schemas use `{ timestamps: true }` (adding `createdAt` / `updatedAt`).

### `User` — `src/models/userModel.js`
| Field | Type | Notes |
|-------|------|-------|
| `name` | String | required, trimmed |
| `email` | String | required, **unique**, lowercased, trimmed |
| `password` | String | required |
| `role` | String | default `'customer'` (also `'owner'`) |
| `image` | String | default Unsplash avatar |
| `location` | `{ latitude: Number, longitude: Number }` | defaults to Tel Aviv coords |

### `Restaurant` — `src/models/restaurantModel.js`
| Field | Type | Notes |
|-------|------|-------|
| `name` | String | required, trimmed |
| `foodType` | String | default `''` |
| `latitude` / `longitude` | Number | default `null` |
| `ownerEmail` | String | default `''` (links a restaurant to its owner) |
| `image` | String | default Unsplash image |
| `isActive` | Boolean | default `true` (soft delete flag) |

### `Product` — `src/models/productModel.js`
| Field | Type | Notes |
|-------|------|-------|
| `restaurantId` | ObjectId → `Restaurant` | required |
| `name` | String | required, trimmed |
| `description` | String | default `''` |
| `price` | Number | default `0` |
| `image` | String | default Unsplash image |
| `isActive` | Boolean | default `true` (soft delete flag) |

### `Order` — `src/models/orderModel.js`
| Field | Type | Notes |
|-------|------|-------|
| `userId` | String | required |
| `userEmail` | String | default `''` |
| `restaurantName` | String | required |
| `total` | Number | required |
| `items` | `[OrderItem]` | embedded sub‑documents (`_id: false`) |
| `date` | String | human‑readable, `en-GB` locale |
| `status` | String | default `'good'`; cancellation sets `'canceled'` |

**`OrderItem`** sub‑schema: `{ id: String, name: String, price: Number, quantity: Number (min 1) }`.

> `src/models/schemas.js` additionally documents the *legacy* in‑memory shapes (numeric IDs) from the
> pre‑MongoDB phase; the Mongoose models above are the source of truth today.

---

## 6. Frontends — Web & Mobile

### 6.1 React Web App (`client/`)

- **Component architecture** (`client/src/components/`):
  - `HomeScreen.jsx` — top‑level container that switches between three views: customer restaurant
    browsing, order history, and the owner management console; handles restaurant fetching, logout,
    dark mode, and deletion.
  - `AuthPages.jsx` — combined login/registration UI with role selection, password validation,
    profile‑image upload, and location input.
  - `CustomerMenuView.jsx` — restaurant menu with a shopping cart (quantity controls, totals) and
    order submission.
  - `ManagerConsole.jsx` — restaurant creation form for owners.
  - `RestaurantMenuManager.jsx` — owner menu CRUD (list / add / delete products).
  - `RestaurantCard.jsx` — reusable card showing restaurant info + Haversine distance to the user.
  - `SearchBar.jsx` — reusable real‑time filter input.
- **State management:** `client/src/context/AuthContext.jsx` (React Context). Stores `user`, `token`,
  and a `loading` flag. The JWT is persisted in `localStorage`; on mount the token payload is
  base64‑decoded to rehydrate the user. Exposes `login`, `register`, `logout`. `login` POSTs to
  `/api/users/login`; `register` POSTs to `/api/users/register` (no auto‑login).
- **Routing:** `react-router-dom` with a `<Switch>`/`<Route>` setup and a custom `ProtectedRoute`
  wrapper:
  | Path | Component | Guard |
  |------|-----------|-------|
  | `/login`, `/register` | `AuthPages` | redirect to `/` if already authed |
  | `/` | `HomeScreen` (customer) | public |
  | `/history` | `HomeScreen` (order history) | 🔒 any user |
  | `/manager` | `HomeScreen` (manager) | 🔒 `owner` only |
  | `*` | redirect → `/` | — |
- **API communication:** native **Fetch API**, base URL hardcoded to `http://localhost:5000`,
  JWT sent via `Authorization: Bearer <token>`.

### 6.2 React Native Mobile App (`mobile/`)

Expo 54 / React Native 0.81 / React 19, runs on iOS, Android, and web.

- **Component architecture:**
  - Reusable components (`mobile/src/components/`): `FormInput`, `ImageInput` (web file‑picker vs.
    native URL entry), `PrimaryButton` (brand/danger variants), and `ScreenState`
    (`LoadingState` / `ErrorState` / `EmptyState`).
  - Screens (`mobile/src/screens/`): `AuthScreen` (login/register), `RestaurantsScreen`
    (distance‑sorted list with debounced server search), `RestaurantMenuScreen` (menu + cart +
    checkout modal), `OrdersScreen` (expandable order history), `ProfileScreen` (info + theme toggle
    + logout), `ManagerScreen` (owner CRUD for restaurants and products).
- **State management:** two React Contexts persisted via **AsyncStorage**:
  - `AuthContext.js` — `token` (key `wolt_mobile_token`), decoded `user`, `loading`; validates JWT
    expiry on boot; exposes `login` / `register` / `logout`.
  - `ThemeContext.js` — `mode` (`light`/`dark`, key `wolt_mobile_theme`), `isDarkMode`, and the active
    `colors` palette; exposes `toggleTheme`.
- **Navigation:** **React Navigation 7** (`mobile/src/navigation/AppNavigator.js`) — a native‑stack
  whose content depends on auth state. Unauthenticated users see the `Auth` screen; authenticated
  users see `HomeTabs` (a bottom‑tab navigator) plus a nested `RestaurantMenu` stack screen. Tabs are
  role‑aware: **customers** get Restaurants / Orders / Profile; **owners** additionally get a Manager
  tab. Navigation state is persisted to AsyncStorage. Screens use `useFocusEffect` to refetch on focus.
- **API layer** (`mobile/src/services/api/`): a shared `apiRequest` helper in `client.js` (10s timeout
  via `AbortController`, JWT header injection, `ApiError` on non‑2xx). The base URL comes from
  `mobile/src/config/api.js`: `EXPO_PUBLIC_API_URL` on native (fallback LAN IP), or
  `http://<window.location.hostname>:5000` on web. Endpoint modules: `auth.js`, `restaurants.js`,
  `orders.js`, `search.js`.

---

## 7. Core Features

- **JWT authentication** with role‑based authorization (`customer` vs `owner`).
- **Restaurant & menu management** for owners (create / update / soft‑delete).
- **Browse, cart, and ordering** for customers, with order history.
- **Distance‑aware restaurant listing** using user coordinates (Haversine).
- **Collaborative‑filtering recommendations** powered by the C++ TCP engine.
- **Dark / light theming** on both clients.
- **Input validation** on client and server.

---

## 8. Screenshots

| | |
|---|---|
| Login | ![Login](Images/login.png) |
| Register | ![Register](Images/register.png) |
| Home — Manager | ![Home manager](Images/homem.png) |
| Home — Customer | ![Home customer](Images/homeCustomer.png) |
| Restaurant Menu | ![Menu](Images/menu.png) |
| Dark Mode | ![Dark](Images/dark.png) |
| Add Restaurant | ![Add restaurant](Images/addR.png) |
| Add Meal | ![Add meal](Images/addM.png) |
| Order History | ![History](Images/history.png) |

---

## 9. Team Workflow (JIRA & Git)

The development process was strictly managed using **JIRA** via Agile Sprints, ensuring organized teamwork and continuous integration.
- **JIRA:** Work was divided into Epics, User Stories, and Tasks. We held regular status meetings (at least twice a week), assigned tasks to specific team members before work began, and tracked progress through designated states (To Do, In Progress, Code Review, Done). Blockers between tasks were actively mapped.
- **Git & GitHub:** We enforced a strict **Feature Branch** workflow. Every task had a dedicated branch corresponding to its JIRA issue. Code was merged into the main branch exclusively via **Pull Requests (PRs)**. A mandatory Code Review phase was enforced, meaning the team member who opened the PR could not approve it themselves—approval from another team member was required before merging.

---

## Wiki

Long‑form documentation lives in the repository's `wiki/` directory (and is intended to be published
to the GitHub Wiki):

- `wiki/Home.md`
- `wiki/01-Architecture-Overview.md`
- `wiki/02-Docker-and-Execution.md`
- `wiki/03-Cpp-Recommendation-Server.md`
- `wiki/04-Nodejs-Backend-API.md`
- `wiki/05-Database-Schemas.md`
- `wiki/06-Frontends.md`
