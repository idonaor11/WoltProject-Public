import { apiRequest } from "./client";

export function createOrder(token, payload) {
  return apiRequest("/api/orders", {
    method: "POST",
    token,
    body: payload,
  });
}

export function getOrders(token) {
  return apiRequest("/api/orders", {
    token,
  });
}

export function getOrder(token, orderId) {
  return apiRequest(`/api/orders/${orderId}`, {
    token,
  });
}
