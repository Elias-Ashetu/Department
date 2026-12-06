
const API_URL = import.meta.env.VITE_API_URL;

// ============================================
// REUSABLE API REQUEST FUNCTION
// ============================================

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

// ============================================
// GET ALL DEPARTMENT HEADS
// ============================================

export async function getDepartmentHeads({
  page = 1,
  limit = 10,
  isActive,
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (isActive !== undefined && isActive !== "") {
    params.append("isActive", String(isActive));
  }

  return apiRequest(`/api/department-heads?${params.toString()}`);
}

// ============================================
// GET DEPARTMENT HEAD BY USER ID
// ============================================

export async function getDepartmentHeadById(userId) {
  if (!userId) {
    throw new Error("Department Head user ID is required.");
  }

  return apiRequest(
    `/api/department-heads/${encodeURIComponent(userId)}`
  );
}

// ============================================
// ASSIGN DEPARTMENT HEAD
// ============================================

export async function assignDepartmentHead(assignmentData) {
  if (!assignmentData.userId) {
    throw new Error("Please select a Department Head.");
  }

  if (!assignmentData.departmentId) {
    throw new Error("Please select a department.");
  }

  if (!assignmentData.startDate) {
    throw new Error("Assignment start date is required.");
  }

  return apiRequest("/api/department-heads/assignments", {
    method: "POST",
    body: JSON.stringify({
      userId: assignmentData.userId,
      departmentId: assignmentData.departmentId,
      assignmentType: assignmentData.assignmentType || "PRIMARY",
      startDate: assignmentData.startDate,
    }),
  });
}
