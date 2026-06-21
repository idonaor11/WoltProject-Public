import { apiRequest } from "./client";

export function registerUser(input) {
  return apiRequest("/api/users/register", {
    method: "POST",
    body: input,
  });
}

export function loginUser({ username, password, requestedRole }) {
  return apiRequest("/api/users/login", {
    method: "POST",
    body: { email: username, password, requestedRole },
  });
}
