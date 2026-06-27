# Docker & Execution

## Dockerfiles

| File | Builds | Base image | Exposes | Notes |
|------|--------|-----------|---------|-------|
| `Dockerfile` | C++ server `wolt_app` | `ubuntu:22.04` | `12345` | Multi‑stage: stage 1 installs `build-essential cmake wget libssl-dev`, runs `cmake .. && make`; stage 2 copies only the `wolt_app` binary. `CMD ["./wolt_app", "12345"]`. |
| `Dockerfile.node` | Express backend | `node:20-alpine` | `5000` | Installs root deps, copies `src/`, runs the server. |
| `Dockerfile.web` | React web client | `node:20-alpine` | `3000` | Copies `client/`, `npm install`, `CMD ["npm","start"]`. |

## docker-compose.yml

Defines four services on the `wolt-network` bridge network:

| Service | Container | Ports (host→container) | Key config |
|---------|-----------|------------------------|------------|
| `mongo` | `wolt_mongo_container` | `27018 → 27017` | `mongo:7`; volume `mongo-data:/data/db`. |
| `wolt-server` | `wolt_server_container` | `12345 → 12345` | C++ recommendation engine, built from the root `Dockerfile`. Backend reaches it via hostname `wolt-server`. |
| `backend` | `wolt_backend_container` | `5000 → 5000` | `Dockerfile.node`; env `PORT=5000`, `MONGO_URI=mongodb://mongo:27017/wolt`, `JWT_SECRET=super_secret_key`; `depends_on: mongo, wolt-server`. |
| `frontend` | `wolt_frontend_container` | `3000 → 3000` | `Dockerfile.web`; `depends_on: backend`. |

## Run the entire system (one command)

A single `docker compose up --build` builds and launches the **full four‑tier stack** — MongoDB, the
C++ recommendation server, the Node backend, and the web frontend:

```bash
git clone https://github.com/AndyTefalet/WoltProject3.git
cd WoltProject3

docker compose up --build      # build + start mongo, wolt-server (C++), backend, frontend

# Web app:            http://localhost:3000
# Backend health:     http://localhost:5000/api/test
# C++ server (debug):  nc localhost 12345
# MongoDB (host tool): mongodb://127.0.0.1:27018

docker compose down            # stop & remove containers + network
```

MongoDB data persists across runs in the named volume `mongo-data`.

## Environment variables

`.env.example` (backend run outside Docker):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27018/wolt
JWT_SECRET=super_secret_key
```
Inside Compose the backend instead uses `mongodb://mongo:27017/wolt`.

## The C++ server under Compose

No separate step is needed — the C++ recommendation server is the `wolt-server` Compose service
(built from the root `Dockerfile`) and starts automatically with `docker compose up --build`. On
startup it logs `Wolt TCP Server is running and listening on port 12345...`, and the backend reaches
it at `wolt-server:12345` over the shared `wolt-network`.

## Build & test C++ locally (no Docker)

```bash
mkdir build && cd build
cmake ..
make -j$(nproc)

./wolt_app 12345     # run the TCP server
./runTests           # GoogleTest suite (parser + recommender)
```

## Run the mobile app

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://<your-LAN-ip>:5000 npx expo start
```
