import { apiRequest } from "./client";

export function searchByQuery(query) {
  return apiRequest(`/api/search/${encodeURIComponent(query)}`);
}
