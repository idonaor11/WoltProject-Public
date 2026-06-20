import { apiRequest } from "./client";

export function getRestaurants() {
  return apiRequest("/api/restaurants");
}

export function getRestaurantProducts(restaurantId) {
  return apiRequest(`/api/restaurants/${restaurantId}/products`);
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
  return apiRequest(`/api/restaurants/${restaurantId}/products`, {
    method: "POST",
    token,
    body: payload,
  });
}

export function deleteProduct(token, restaurantId, productId) {
  return apiRequest(`/api/restaurants/${restaurantId}/products/${productId}`, {
    method: "DELETE",
    token,
  });
}
