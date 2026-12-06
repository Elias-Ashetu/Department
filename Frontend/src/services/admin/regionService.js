
const API_URL = "https://department-selection-backend.onrender.com/api/regions";

// GET: Fetch all regions
export const getRegions = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch regions.");
  }

  return result;
};

// POST: Create a region
export const createRegion = async (regionData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: regionData.name,
      code: regionData.code,
      isDevelopingRegion: regionData.isDevelopingRegion,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create region.");
  }

  return result;
};

// GET: Fetch a region by ID
export const getRegionById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch region details.");
  }

  return result;
};

// PATCH: Update region information
export const updateRegion = async (id, regionData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: regionData.name,
      code: regionData.code,
      isDevelopingRegion: regionData.isDevelopingRegion,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update region.");
  }

  return result;
};

// PATCH: Activate or deactivate a region
export const updateRegionStatus = async (id, isActive) => {
  const response = await fetch(`${API_URL}/${id}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isActive,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update region status.");
  }

  return result;
};
