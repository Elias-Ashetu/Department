
const API_URL = import.meta.env.VITE_API_URL;

// Reusable API request function

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: "include",
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body && {
        "Content-Type": "application/json",
      }),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || "Something went wrong. Please try again."
    );
  }

  return result;
}

// 1. Get all Department Head assignments
export async function getDepartmentHeads({
  page = 1,
  limit = 10,
  search = "",
  status = "",
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.append("search", search.trim());
  }

  if (status) {
    params.append("status", status);
  }

  return apiRequest(
    `/api/dean/department-heads?${params.toString()}`
  );
}

// 2. Get a single Department Head assignment
export async function getDepartmentHeadById(userId) {
  return apiRequest(
    `/api/dean/department-heads/${userId}`
  );
}

// 3. Create a Department Head account
export async function createDepartmentHead(headData) {
  return apiRequest("/api/dean/department-heads", {
    method: "POST",
    body: JSON.stringify(headData),
  });
}

// 4. Assign a Department Head to a department
export async function assignDepartmentHead(assignmentData) {
  return apiRequest("/api/dean/department-head-assignments", {
    method: "POST",
    body: JSON.stringify(assignmentData),
  });
}

// 5. Get departments for the assignment form
export async function getDepartments() {
  return apiRequest("/api/departments");
}
