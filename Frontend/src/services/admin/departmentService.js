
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
// GET ALL ACTIVE CAMPUSES
// ============================================

export async function getCampuses() {
  const result = await apiRequest("/api/campuses");

  return result.data;
}

// ============================================
// GET CAMPUS BY ID
// ============================================

export async function getCampusById(campusId) {
  if (!campusId) {
    throw new Error("Campus ID is required.");
  }

  const result = await apiRequest(
    `/api/campuses/${encodeURIComponent(campusId)}`
  );

  return result.data;
}

// ============================================
// GET ALL ACTIVE SCHOOLS
// ============================================

export async function getSchools() {
  const result = await apiRequest("/api/schools?page=1&limit=100");

  if (!Array.isArray(result.data)) {
    throw new Error("Unable to retrieve schools.");
  }

  return result.data;
}

// ============================================
// GET ALL ACTIVE DEPARTMENTS
// ============================================

export async function getDepartments() {
  const result = await apiRequest("/api/departments");

  return result.data;
}

// ============================================
// GET DEPARTMENT BY ID
// ============================================

export async function getDepartmentById(departmentId) {
  if (!departmentId) {
    throw new Error("Department ID is required.");
  }

  const result = await apiRequest(
    `/api/departments/${encodeURIComponent(departmentId)}`
  );

  return result.data;
}

// ============================================
// CREATE DEPARTMENT
// ============================================

export async function createDepartment(departmentData) {
  if (!departmentData.name?.trim()) {
    throw new Error("Department name is required.");
  }

  if (!departmentData.code?.trim()) {
    throw new Error("Department code is required.");
  }

  if (!departmentData.campusId) {
    throw new Error("Please select a campus.");
  }

  if (!departmentData.schoolId) {
    throw new Error("Please select a school.");
  }

  const result = await apiRequest("/api/departments", {
    method: "POST",
    body: JSON.stringify({
      name: departmentData.name.trim(),
      code: departmentData.code.trim(),
      campusId: departmentData.campusId,
      schoolId: departmentData.schoolId,

      // Additional department information
      description: departmentData.description?.trim() || "",
      vision: departmentData.vision?.trim() || "",
      mission: departmentData.mission?.trim() || "",
      objectives: departmentData.objectives?.trim() || "",
    }),
  });

  return result;
}

// Update an existing department
export async function updateDepartment(departmentId, departmentData) {
  if (!departmentId) {
    throw new Error("Department ID is required.");
  }

  if (!departmentData.name?.trim()) {
    throw new Error("Department name is required.");
  }

  if (!departmentData.code?.trim()) {
    throw new Error("Department code is required.");
  }

  if (!departmentData.campusId) {
    throw new Error("Please select a campus.");
  }

  if (!departmentData.schoolId) {
    throw new Error("Please select a school.");
  }

  const result = await apiRequest(
    `/api/departments/${encodeURIComponent(departmentId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        name: departmentData.name.trim(),
        code: departmentData.code.trim(),
        campusId: departmentData.campusId,
        schoolId: departmentData.schoolId,
        isActive: departmentData.isActive,
      }),
    }
  );

  return result;
}