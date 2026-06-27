# Database (MongoDB) Schemas

Persistence uses **Mongoose 8**. The connection is opened in `src/config/db.js` from the `MONGO_URI`
environment variable. Each model defines a `toPublic*` mapper that converts `_id` (ObjectId) to a
string `id` field for frontend compatibility. All top‑level schemas enable `{ timestamps: true }`,
adding `createdAt` and `updatedAt`.

## User — `src/models/userModel.js`

| Field | Type | Constraints / default |
|-------|------|------------------------|
| `name` | String | required, trimmed |
| `email` | String | required, **unique**, lowercased, trimmed |
| `password` | String | required |
| `role` | String | default `'customer'` (also `'owner'`) |
| `image` | String | default Unsplash avatar URL |
| `location.latitude` | Number | default `32.0840` |
| `location.longitude` | Number | default `34.8878` |

Helpers: `createUser`, `findUserByEmail`, `findUserByName`, `findUserById`, `getAllUsers`.

## Restaurant — `src/models/restaurantModel.js`

| Field | Type | Constraints / default |
|-------|------|------------------------|
| `name` | String | required, trimmed |
| `foodType` | String | default `''` |
| `latitude` | Number | default `null` |
| `longitude` | Number | default `null` |
| `ownerEmail` | String | default `''` (links restaurant → owner) |
| `image` | String | default Unsplash URL |
| `isActive` | Boolean | default `true` (soft‑delete flag) |

`deleteRestaurant` sets `isActive=false` rather than removing the document; `getAllRestaurants`
defaults to returning only active restaurants.

## Product — `src/models/productModel.js`

| Field | Type | Constraints / default |
|-------|------|------------------------|
| `restaurantId` | ObjectId → `Restaurant` | required |
| `name` | String | required, trimmed |
| `description` | String | default `''` |
| `price` | Number | default `0` |
| `image` | String | default Unsplash URL |
| `isActive` | Boolean | default `true` (soft‑delete flag) |

`deleteProduct` is a soft delete (`isActive=false`).

## Order — `src/models/orderModel.js`

| Field | Type | Constraints / default |
|-------|------|------------------------|
| `userId` | String | required |
| `userEmail` | String | default `''` |
| `restaurantName` | String | required |
| `total` | Number | required |
| `items` | `[OrderItem]` | embedded sub‑documents, default `[]` |
| `date` | String | human‑readable `en-GB`, default now |
| `status` | String | default `'good'`; cancellation → `'canceled'` |

### OrderItem (embedded sub‑schema, `_id: false`)

| Field | Type | Constraints |
|-------|------|-------------|
| `id` | String | required |
| `name` | String | required |
| `price` | Number | required |
| `quantity` | Number | required, min `1` |

Behavior notes: `updateOrder` and `cancelOrder` refuse to act on an already‑canceled order;
`toPublicOrder` derives a fallback `date` from `createdAt` or the ObjectId timestamp when `date` is
absent.

## Legacy schema note

`src/models/schemas.js` documents the **pre‑MongoDB** in‑memory data shapes (numeric IDs, e.g.
`OrderSchema.items = "array of { productId, quantity }"`). These are historical; the Mongoose models
above are the current source of truth. The C++ server keeps its own separate persistence in
`data/users.txt` (`userId:pid1,pid2,...`).
