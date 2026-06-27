# Frontends — Web & Mobile

Two clients share the same backend and feature set: a React SPA (`client/`) and a React Native / Expo
app (`mobile/`).

---

## React Web App (`client/`)

### Component architecture (`client/src/components/`)

| Component | Responsibility |
|-----------|----------------|
| `HomeScreen.jsx` | Top‑level container; switches between three views — customer browsing, order history, and the owner management console. Fetches restaurants, handles logout, dark mode, and restaurant deletion. |
| `AuthPages.jsx` | Combined login/registration UI: role selection, password validation, profile‑image upload, location input. |
| `CustomerMenuView.jsx` | Restaurant menu with a shopping cart (quantity controls, total), submits orders with the Bearer token. |
| `ManagerConsole.jsx` | Restaurant creation form for owners (`POST /api/restaurants`). |
| `RestaurantMenuManager.jsx` | Owner menu CRUD: list / add / delete products. |
| `RestaurantCard.jsx` | Reusable card showing restaurant info + Haversine distance to the user. |
| `SearchBar.jsx` | Reusable real‑time filter input. |

### State management

`client/src/context/AuthContext.jsx` — a React Context provider storing `user`, `token`, and a
`loading` flag.
- The JWT is persisted in **`localStorage`**; on mount the token payload is base64‑decoded to
  rehydrate the `user`.
- `login(...)` → `POST /api/users/login`, stores the returned JWT and decodes it.
- `register(...)` → `POST /api/users/register` (does **not** auto‑login).
- `logout()` clears `localStorage` and state.
- Provides `{ user, token, login, register, logout, loading }`.

### Routing (`client/src/App.js`)

`react-router-dom` with `<Switch>`/`<Route>` and a custom `ProtectedRoute` wrapper that waits for
`loading`, redirects unauthenticated users to `/login`, and enforces an optional `allowedRole`.

| Path | Component (view) | Guard |
|------|------------------|-------|
| `/login`, `/register` | `AuthPages` | redirect to `/` if already authenticated |
| `/` (exact) | `HomeScreen` (customer) | public |
| `/history` | `HomeScreen` (order history) | 🔒 any authenticated user |
| `/manager` | `HomeScreen` (manager list) | 🔒 `owner` only |
| `*` | redirect → `/` | — |

### API communication

Native **Fetch API**; base URL hardcoded to `http://localhost:5000`. Authenticated requests send
`Authorization: Bearer <token>`. Errors surface via `alert()` and the console.

---

## React Native Mobile App (`mobile/`)

Expo 54, React Native 0.81, React 19. Runs on iOS, Android, and web (with `Platform.OS` branching).

### Component architecture

Reusable components (`mobile/src/components/`):
| Component | Responsibility |
|-----------|----------------|
| `FormInput.js` | Themed text field with label, validation styling, keyboard type, secure entry. |
| `ImageInput.js` | Image picker with preview — web `<input type=file>` (2 MB limit) vs. native URL entry. |
| `PrimaryButton.js` | Pressable with `brand` / `danger` variants and disabled state. |
| `ScreenState.js` | Exports `LoadingState`, `ErrorState`, `EmptyState` full‑screen states. |

Screens (`mobile/src/screens/`):
| Screen | Responsibility |
|--------|----------------|
| `AuthScreen.js` | Login/register (role toggle, location + image on register); shows the API base URL for debugging. |
| `RestaurantsScreen.js` | Distance‑sorted restaurant list, debounced (250 ms) server‑side search + local filter, pull‑to‑refresh. |
| `RestaurantMenuScreen.js` | Menu + cart (productId→quantity), checkout modal, `createOrder`. |
| `OrdersScreen.js` | Order history with expandable detail; parses date from ObjectId/`createdAt`; handles 401 logout. |
| `ProfileScreen.js` | User info, role pill, theme toggle, logout. |
| `ManagerScreen.js` | Owner dashboard: list owned restaurants, modal product CRUD, add‑restaurant form. |

### State management

Two React Contexts persisted via **AsyncStorage**:
- `mobile/src/context/AuthContext.js` — `token` (key `wolt_mobile_token`), decoded `user`, `loading`.
  Validates JWT expiry (`jwt-decode` + `exp`) on boot; exposes `login` / `register` / `logout`.
- `mobile/src/context/ThemeContext.js` — `mode` (`light`/`dark`, key `wolt_mobile_theme`),
  `isDarkMode`, active `colors` palette (`src/theme/colors.js`); exposes `toggleTheme`.

### Navigation (`mobile/src/navigation/AppNavigator.js`)

**React Navigation 7** (native‑stack + bottom‑tabs), conditional on auth state:
- **Unauthenticated:** `Auth` stack screen (`AuthScreen`), header hidden.
- **Authenticated:** `HomeTabs` bottom‑tab navigator + a nested `RestaurantMenu` stack screen.

Role‑aware tabs:
| Role | Tabs |
|------|------|
| customer | Restaurants · Orders · Profile |
| owner | Restaurants (Home) · Manager · Orders · Profile |

Navigation state is persisted to AsyncStorage (`wolt_mobile_navigation_state`); screens use
`useFocusEffect` to refetch when re‑focused.

### API layer (`mobile/src/services/api/`)

- `client.js` — shared `apiRequest(path, options)` helper: 10 s timeout via `AbortController`,
  injects `Authorization: Bearer <token>`, throws `ApiError` on non‑2xx.
- `config/api.js` — base URL resolution:
  - **native:** `process.env.EXPO_PUBLIC_API_URL` (fallback `http://192.168.1.145:5000`).
  - **web:** `http://<window.location.hostname>:5000` (fallback `http://localhost:5000`).
- Endpoint modules:
  - `auth.js` — `registerUser`, `loginUser`.
  - `restaurants.js` — `getRestaurants(location)`, `getRestaurantProducts`, `createRestaurant`,
    `deleteRestaurant`, `createProduct`, `deleteProduct`.
  - `orders.js` — `getOrders`, `getOrder`, `createOrder`.
  - `search.js` — `searchByQuery`.
