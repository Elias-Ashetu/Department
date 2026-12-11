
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
// GET ALL ACADEMIC YEARS
// ============================================

export async function getAcademicYears(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.append("search", filters.search.trim());
  }

  if (filters.status) {
    params.append("status", filters.status);
  }

  const query = params.toString();

  const result = await apiRequest(
    `/api/academic-years${query ? `?${query}` : ""}`
  );

  if (!Array.isArray(result.data)) {
    throw new Error("Unable to retrieve academic years.");
  }

  return result.data;
}

// ============================================
// GET ACADEMIC YEAR BY ID
// ============================================

export async function getAcademicYearById(academicYearId) {
  if (!academicYearId) {
    throw new Error("Academic year ID is required.");
  }

  const result = await apiRequest(
    `/api/academic-years/${encodeURIComponent(academicYearId)}`
  );

  return result.data;
}

// ============================================
// CREATE ACADEMIC YEAR
// ============================================

export async function createAcademicYear(academicYearData) {
  if (!academicYearData.name?.trim()) {
    throw new Error("Academic year name is required.");
  }

  if (!academicYearData.startDate) {
    throw new Error("Start date is required.");
  }

  if (!academicYearData.endDate) {
    throw new Error("End date is required.");
  }

  if (
    new Date(academicYearData.startDate) >=
    new Date(academicYearData.endDate)
  ) {
    throw new Error("End date must be after start date.");
  }

  const result = await apiRequest("/api/academic-years", {
    method: "POST",
    body: JSON.stringify({
      name: academicYearData.name.trim(),
      startDate: academicYearData.startDate,
      endDate: academicYearData.endDate,
    }),
  });

  return result;
}

// ============================================
// UPDATE ACADEMIC YEAR
// ============================================

export async function updateAcademicYear(
  academicYearId,
  academicYearData
) {
  if (!academicYearId) {
    throw new Error("Academic year ID is required.");
  }

  if (
    academicYearData.name !== undefined &&
    !academicYearData.name.trim()
  ) {
    throw new Error("Academic year name cannot be empty.");
  }

  if (
    academicYearData.startDate &&
    academicYearData.endDate &&
    new Date(academicYearData.startDate) >=
      new Date(academicYearData.endDate)
  ) {
    throw new Error("End date must be after start date.");
  }

  const result = await apiRequest(
    `/api/academic-years/${encodeURIComponent(academicYearId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(academicYearData),
    }
  );

  return result;
}

// ============================================
// UPDATE ACADEMIC YEAR STATUS
// ============================================

export async function updateAcademicYearStatus(
  academicYearId,
  status
) {
  if (!academicYearId) {
    throw new Error("Academic year ID is required.");
  }

  if (!["UPCOMING", "COMPLETED"].includes(status)) {
    throw new Error("Invalid academic year status.");
  }

  const result = await apiRequest(
    `/api/academic-years/${encodeURIComponent(academicYearId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );

  return result;
}

// ============================================
// SET CURRENT ACADEMIC YEAR
// ============================================

export async function setCurrentAcademicYear(academicYearId) {
  if (!academicYearId) {
    throw new Error("Academic year ID is required.");
  }

  const result = await apiRequest(
    `/api/academic-years/${encodeURIComponent(academicYearId)}/current`,
    {
      method: "PATCH",
    }
  );

  return result;
}

 