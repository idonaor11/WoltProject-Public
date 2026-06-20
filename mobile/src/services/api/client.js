import { API_BASE_URL } from "../../config/api";

export class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", token, body } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (networkError) {
    if (networkError?.name === "AbortError") {
      throw new ApiError(
        "Server timeout. Check EXPO_PUBLIC_API_URL and backend network access.",
        0,
        null
      );
    }
    throw new ApiError(
      "Cannot reach the server. Check EXPO_PUBLIC_API_URL and backend status.",
      0,
      null
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch (error) {
    payload = text;
  }

  if (!response.ok) {
    const message =
      (payload && payload.error) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}
