
// ==========================================
// Admin User Management API Service
// ==========================================

// Backend base URL
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// Default request configuration
const REQUEST_OPTIONS = {
  credentials: "include",
};

// ==========================================
// Reusable API Response Handler
// ==========================================

async function handleResponse(response, errorMessage) {
  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || errorMessage);
  }

  return result;
}

// ==========================================
// CREATE USER
// Supports:
// - DEAN
// - COORDINATOR
// - DEPARTMENT_HEAD
// - SCIENTIFIC_DIRECTOR
// ==========================================

export async function createUser(userData) {
  const requestBody = {
    name: userData.name.trim(),
    email: userData.email.trim(),
    employeeId: userData.employeeId.trim(),
    role: userData.role,
  };

  const response = await fetch(`${API_URL}/api/admin/users`, {
    ...REQUEST_OPTIONS,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  const result = await handleResponse(
    response,
    "Failed to create user."
  );

  return result.data;
}

// ==========================================
// GET ALL USERS
// Supports:
// - Search by name, email, or username
// - Role filtering
// - Account status filtering
// - Pagination
// ==========================================

export async function getAllUsers({
  page = 1,
  limit = 5,
  search = "",
  role = "",
  isActive = "",
} = {}) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  // Exclude student accounts
  params.set("excludeRole", "STUDENT");

  // Search filter
  const searchTerm = search.trim();

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  // Role filter
  if (role) {
    params.set("role", role);
  }

  // Account status filter
  if (isActive !== "") {
    params.set("isActive", String(isActive));
  }

  const response = await fetch(
    `${API_URL}/api/admin/users?${params.toString()}`,
    {
      ...REQUEST_OPTIONS,
      method: "GET",
    }
  );

  return handleResponse(
    response,
    "Failed to retrieve users."
  );
}

// ==========================================
// GET ONE USER BY ID
// ==========================================

export async function getUserById(id) {
  const response = await fetch(
    `${API_URL}/api/admin/users/${encodeURIComponent(id)}`,
    {
      ...REQUEST_OPTIONS,
      method: "GET",
    }
  );

  return handleResponse(
    response,
    "Failed to fetch user information."
  );
}

// ============================================
// RESET USER PASSWORD
// ============================================

export async function resetUserPassword(id) {
  if (!id) {
    throw new Error("User ID is required.");
  }

  const response = await fetch(
    `${API_URL}/api/admin/users/${encodeURIComponent(id)}/reset-password`,
    {
      ...REQUEST_OPTIONS,
      method: "POST",
    }
  );

  const result = await handleResponse(
    response,
    "Failed to reset user password."
  );

  return result.data;
}
// ==========================================
// UPDATE USER
// Supports all manageable staff accounts.
// ==========================================

export async function updateUser(id, userData) {
  const requestBody = {
    name: userData.name,
    email: userData.email,
    username: userData.username,
    employeeId: userData.employeeId,
    phone: userData.phone,
    jobTitle: userData.jobTitle,
    office: userData.office,
  };

  const response = await fetch(
    `${API_URL}/api/admin/users/${encodeURIComponent(id)}`,
    {
      ...REQUEST_OPTIONS,
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    }
  );

  const result = await handleResponse(
    response,
    "Failed to update user."
  );

  return result.data || result;
}

// ==========================================
// DEACTIVATE USER
// Supports all manageable staff accounts.
// ==========================================

export async function deleteUser(id) {
  const response = await fetch(
    `${API_URL}/api/admin/users/${encodeURIComponent(id)}`,
    {
      ...REQUEST_OPTIONS,
      method: "DELETE",
    }
  );

  return handleResponse(
    response,
    "Failed to deactivate user."
  );
}
