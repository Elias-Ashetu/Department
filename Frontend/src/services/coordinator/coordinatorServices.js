
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// ========================================
// Reusable Response Handler
// ========================================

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

// ========================================
// Student Account Status
// ========================================

export async function updateStudentStatus(universityStudentId, isActive) {
  const url = `${API_URL}/api/students/${encodeURIComponent(
    universityStudentId
  )}/status`;

  const res = await fetch(url, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isActive }),
  });

  const result = await handleResponse(
    res,
    "Failed to update student account status"
  );

  return result.data ?? result;
}

// ========================================
// Regions
// ========================================

export async function getRegions({
  search,
  isDevelopingRegion,
  isActive,
} = {}) {
  const params = new URLSearchParams();

  if (typeof search === "string" && search.trim()) {
    params.set("search", search.trim());
  }

  if (
    isDevelopingRegion !== undefined &&
    ["true", "false", true, false].includes(isDevelopingRegion)
  ) {
    params.set("isDevelopingRegion", String(isDevelopingRegion));
  }

  if (
    isActive !== undefined &&
    ["true", "false", true, false].includes(isActive)
  ) {
    params.set("isActive", String(isActive));
  }

  const queryString = params.toString();

  const url = `${API_URL}/api/regions${
    queryString ? `?${queryString}` : ""
  }`;

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    response,
    "Failed to retrieve regions"
  );

  return result?.data?.regions || [];
}

// ========================================
// Active and Inactive Students
// ========================================

export async function getActiveStudents() {
  const url = `${API_URL}/api/students?studentStatus=ACTIVE`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    res,
    "Failed to retrieve active students"
  );

  return result.pagination.total;
}

export async function getInactiveStudents() {
  const url = `${API_URL}/api/students?studentStatus=INACTIVE`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    res,
    "Failed to retrieve inactive students"
  );

  return result.pagination.total;
}

// ========================================
// Academic Years
// ========================================

export async function getCurrentAcademicYear() {
  const url = `${API_URL}/api/academic-years?status=ACTIVE`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    res,
    "Failed to retrieve current academic year"
  );

  return result.data;
}

// ========================================
// Get Students
// ========================================

export async function getStudents({
  page = 1,
  limit = 10,
  search = "",
  regionId = "",
  gender = "",
  studentStatus,
} = {}) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  const searchTerm =
    typeof search === "string" ? search.trim() : "";

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  if (regionId) {
    params.set("regionId", regionId);
  }

  if (gender) {
    params.set("gender", gender);
  }

  if (studentStatus !== undefined && studentStatus !== "") {
    params.set("studentStatus", String(studentStatus));
  }

  const url = `${API_URL}/api/students?${params.toString()}`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  return await handleResponse(
    res,
    "Failed to retrieve students"
  );
}

// ========================================
// Get Student By ID
// ========================================

export async function getStudentById(universityStudentId) {
  const url = `${API_URL}/api/students/${encodeURIComponent(
    universityStudentId
  )}`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    res,
    "Failed to retrieve student"
  );

  return result.data?.student ?? result.data ?? result;
}

// ========================================
// Create Student
// ========================================

export async function createStudent(data) {
  const url = `${API_URL}/api/students`;

  const res = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await handleResponse(
    res,
    "Failed to create student"
  );

  return result;
}

// ========================================
// Update Student
// ========================================

export async function updateStudent(universityStudentId, data) {
  const url = `${API_URL}/api/students/${encodeURIComponent(
    universityStudentId
  )}`;

  const res = await fetch(url, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await handleResponse(
    res,
    "Failed to update student"
  );

  return result.data ?? result;
}

// ========================================
// Get Student Temporary Password
// ========================================

export async function getStudentTemporaryPassword(userId) {
  const url = `${API_URL}/api/students/${encodeURIComponent(
    userId
  )}/temporary-password`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    res,
    "Failed to retrieve temporary password"
  );

  return result.data ?? result;
}

// ========================================
// Get Total Students
// ========================================

export async function getStudentsTotal() {
  const url = `${API_URL}/api/students`;

  const allStudents = await fetch(url, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(
    allStudents,
    "Failed to retrieve total students"
  );

  return result.pagination.total;
}
