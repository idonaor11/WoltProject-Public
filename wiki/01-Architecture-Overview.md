# Architecture Overview

The system has **four independent components** communicating over two protocols: HTTP/REST (clients ↔
backend) and a raw TCP line protocol (backend ↔ C++ engine).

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
                      │ "VIEW <userId> <productId>\n"│  (:27017)   │
                      ▼                              └─────────────┘
            ┌──────────────────────────┐
            │ C++ TCP Recommendation   │
            │ Server (wolt_app, :12345)│
            └──────────────────────────┘
```

## The four components

### 1. C++ TCP Recommendation Server (`src/`)
C++17 server using POSIX sockets. Accepts newline‑delimited text commands, runs a user‑based
collaborative‑filtering algorithm, and persists view history to a flat file (`data/users.txt`).
Built into the `wolt_app` binary. See **[C++ Recommendation Server](03-Cpp-Recommendation-Server.md)**.

### 2. Node.js / Express Backend (`src/`)
Express 5 MVC application (routes → controllers → models). Owns authentication (JWT), authorization
(role‑based), all business logic, and MongoDB persistence via Mongoose. Also acts as a **TCP client**
to the C++ server. See **[Node.js Backend API](04-Nodejs-Backend-API.md)**.

### 3. React Web App (`client/`)
Single‑page application for customers and owners. Context‑based auth, React Router routing, Fetch‑based
API calls. See **[Frontends](06-Frontends.md)**.

### 4. React Native Mobile App (`mobile/`)
Expo app (iOS/Android/web) with the same feature set, React Navigation routing, AsyncStorage‑persisted
auth and theme contexts. See **[Frontends](06-Frontends.md)**.

## Communication summary

| From → To | Protocol | Details |
|-----------|----------|---------|
| Web / Mobile → Backend | HTTP/REST (JSON) | JWT in `Authorization: Bearer <token>`. Web base URL `http://localhost:5000`; mobile resolves from `EXPO_PUBLIC_API_URL`. |
| Backend → C++ Server | Raw TCP | `src/recommendationClient.js` opens a socket to `wolt-server:12345` and writes `VIEW <userId> <productId>\n` when a user views a product. |
| Backend → MongoDB | Mongoose | Connection string from `MONGO_URI`. |

## One-command startup

The entire four‑tier stack — MongoDB, the C++ recommendation server, the Node backend, and the React
web frontend — is launched together by a single `docker compose up --build`. The C++ server runs as
the `wolt-server` Compose service, and the backend reaches it by that hostname on the shared
`wolt-network` (see **[Docker & Execution](02-Docker-and-Execution.md)**). Because view‑reporting is
fire‑and‑forget, the backend stays responsive even if a recommendation request momentarily fails.
