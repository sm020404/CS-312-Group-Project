const API_URL = "http://localhost:5000/api";

// Saves token in one spot
export function getToken() {
  return localStorage.getItem("token");
}

// Basic request helper
export async function apiRequest(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...options.headers,
    },
  });

  return response.json();
}