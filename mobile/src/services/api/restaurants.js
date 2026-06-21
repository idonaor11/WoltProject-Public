import { apiRequest } from "./client";

function getCoordinate(source, key) {
  const value = Number(source?.[key] ?? source?.location?.[key]);
  return Number.isFinite(value) ? value : null;
}

export function getRestaurants(location) {
  const latitude = getCoordinate(location, "latitude");
  const longitude = getCoordinate(location, "longitude");
  const query =
    latitude !== null && longitude !== null
      ? `?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(
          longitude
        )}`
      : "";

  return apiRequest(`/api/restaurants${query}`);
}

export function getRestaurantProducts(restaurantId) {
  return apiRequest(`/api/products/${restaurantId}/products`);
}

export function createRestaurant(token, payload) {
  return apiRequest("/api/restaurants", {
    method: "POST",
    token,
    body: payload,
  });
}

export function deleteRestaurant(token, restaurantId) {
  return apiRequest(`/api/restaurants/${restaurantId}`, {
    method: "DELETE",
    token,
  });
}

export function createProduct(token, restaurantId, payload) {
  return apiRequest(`/api/products/${restaurantId}/products`, {
    method: "POST",
    token,
    body: payload,
  });
}

export function deleteProduct(token, restaurantId, productId) {
  return apiRequest(`/api/products/${restaurantId}/products/${productId}`, {
    method: "DELETE",
    token,
  });
}
