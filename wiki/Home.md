# Wolt Project 3 — Wiki

Welcome to the technical wiki for **Wolt Project 3**, a four‑tier food‑delivery and recommendation
platform.

**Authors:** Ilay Helfgott · Andashaw Tefalet · Ido Naor

## Pages

1. **[Architecture Overview](01-Architecture-Overview.md)** — the four components and how they talk.
2. **[Docker & Execution](02-Docker-and-Execution.md)** — Dockerfiles, Compose, exact run commands.
3. **[C++ Recommendation Server](03-Cpp-Recommendation-Server.md)** — TCP protocol, algorithm, SOLID/TDD.
4. **[Node.js Backend API](04-Nodejs-Backend-API.md)** — full REST route list and the TCP socket integration.
5. **[Database Schemas](05-Database-Schemas.md)** — all MongoDB / Mongoose models.
6. **[Frontends](06-Frontends.md)** — React web and React Native architecture.

## At a glance

| Component | Path | Port | Protocol |
|-----------|------|------|----------|
| C++ TCP Recommendation Server | `src/` (`main.cpp`, `CLI_Andy/`, `RecommandCmake/`, `storage/`) | 12345 | Raw TCP line protocol |
| Node.js / Express backend | `src/` (`app.js`, `routes/`, `controllers/`, `models/`) | 5000 | HTTP/REST + Mongoose + TCP client |
| React web app | `client/` | 3000 | HTTP/REST |
| React Native (Expo) app | `mobile/` | Expo dev server | HTTP/REST |
| MongoDB | (container) | 27018→27017 | Mongoose |
