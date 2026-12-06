
const API_URL = import.meta.env.VITE_API_URL;

// Get all active campuses
export const getCampuses = async () => {
  const response = await fetch(`${API_URL}/api/campuses`, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch campuses.");
  }

  return result;
};

// Create a campus
export const createCampus = async (campusData) => {
  const response = await fetch(`${API_URL}/api/campuses`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(campusData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create campus.");
  }

  return result;
};

// Get campus by ID
export const getCampusById = async (id) => {
  const response = await fetch(`${API_URL}/api/campuses/${id}`, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch campus details.");
  }

  return result;
};

// Update campus
export const updateCampus = async (id, campusData) => {
  console.log("Campus ID:", id);
  console.log("Request body:", campusData);

  const response = await fetch(`${API_URL}/api/campuses/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(campusData),
  });

  const result = await response.json();

  console.log("HTTP Status:", response.status);
  console.log("Backend response:", result);

  if (!response.ok) {
    throw new Error(result.message || "Failed to update campus.");
  }

  return result;
};