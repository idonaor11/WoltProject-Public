# Node.js Backend (REST API)

Express 5 MVC app. Entry point `src/app.js` enables CORS + JSON body parsing, mounts routers, connects
to MongoDB (`src/config/db.js`), runs the idempotent seeder (`src/seed.js`), and listens on
`0.0.0.0:5000`.

Base URL: `http://localhost:5000`. Legend: 🔒 requires JWT (`protectedRoute`), 👑 requires `owner` role.

## Routes

### Health
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/test` | Liveness check. |

### Users & Auth — `src/routes/usersRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/users` | Register (default route). |
| POST | `/api/users/register` | Register (explicit). |
| POST | `/api/users/login` | Authenticate, return a JWT. |
| GET | `/api/users/debug-users` | Debug: list all users. |
| GET | `/api/users/:userId` | Get a user's public profile. |

### Tokens — `src/routes/tokensRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/tokens` | Assignment‑shaped login alias (reuses `login`). |

### Restaurants — `src/routes/restaurantsRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/restaurants` | List active restaurants. |
| POST | `/api/restaurants` | 🔒👑 Create a restaurant. |
| GET | `/api/restaurants/:id` | Get one restaurant. |
| PATCH | `/api/restaurants/:id` | 🔒👑 Update a restaurant. |
| DELETE | `/api/restaurants/:id` | 🔒👑 Soft‑delete (`isActive=false`). |

### Products — `src/routes/productsRoutes.js`
Mounted at **both** `/api/restaurants` and `/api/products`.
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/restaurants/:id/products` | List active products of a restaurant. |
| POST | `/api/restaurants/:id/products` | 🔒👑 Create a product (owner‑of‑restaurant enforced). |
| GET | `/api/restaurants/:id/products/:pId` | 🔒 Get a product **and report the view to the C++ server**. |
| PATCH | `/api/restaurants/:id/products/:pId` | 🔒👑 Update a product. |
| DELETE | `/api/restaurants/:id/products/:pId` | 🔒👑 Soft‑delete a product. |

> Because the router is also mounted under `/api/products`, the frontends' calls to
> `/api/products/:id/products` resolve to the same handlers.

### Orders — `src/routes/ordersRoutes.js` (all 🔒)
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/orders` | List the authenticated user's orders. |
| POST | `/api/orders` | Create an order. |
| GET | `/api/orders/:id` | Get one order. |
| PATCH | `/api/orders/:id` | Update an order (blocked once canceled). |
| DELETE | `/api/orders/:id` | Cancel (soft) → `status='canceled'`. |

### Search — `src/routes/searchRoutes.js`
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/search/:query` | Search restaurants/products by query. |

## Authentication & authorization (`src/tokenChecker.js`)

- `protectedRoute` — verifies `Authorization: Bearer <token>` against `JWT_SECRET`, attaches the
  decoded payload to `req.user`, else `401`.
- `requireRole(...roles)` — `403` unless `req.user.role` is allowed (used with `'owner'`).

## TCP socket to the C++ server

The **only** integration point is `src/recommendationClient.js`:

```js
const net = require('net');
function reportProductView(productId, userId) {
  const command = `VIEW ${userId} ${productId}\n`;
  const client = new net.Socket();
  client.connect(12345, 'wolt-server', () => {   // host: wolt-server, port: 12345
    client.write(command);
    client.end();
  });
  client.on('error', e => console.error('Recommendation Client Error:', e.message));
}
module.exports = { reportProductView };
```

Invoked from `productsController.getProduct` (`src/controllers/productsController.js`) for every
authenticated single‑product fetch:

```js
if (req.user && req.user.userId) {
  recommendationClient.reportProductView(pId, req.user.userId);
}
```

The connection is fire‑and‑forget (socket opened, written, closed immediately); errors are logged but
do not fail the HTTP request. `src/tcp_client.js` is a separate standalone probe that connects to
`127.0.0.1:12345` to verify connectivity.

## MVC layout

```
src/
├─ app.js                 # bootstrap: CORS, JSON, routers, DB connect, seed, listen
├─ config/db.js           # mongoose.connect(MONGO_URI)
├─ routes/                # express routers (thin)
├─ controllers/           # request handlers / business logic
├─ models/                # mongoose models + toPublic* mappers
├─ utils/asyncWrapper.js  # async error-forwarding wrapper
├─ tokenChecker.js        # JWT auth + role middleware
├─ recommendationClient.js# TCP client to the C++ server
└─ seed.js                # idempotent demo data seeder
```

## Seed data

On first startup (empty DB) the seeder inserts two demo restaurants owned by `demo.owner@wolt.com` —
*Burger House* and *Pizza Palace* — each with two products.
