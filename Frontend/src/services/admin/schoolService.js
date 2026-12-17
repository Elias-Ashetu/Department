
const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://department-selection-backend.onrender.com";

// ============================================
// REUSABLE RESPONSE HANDLER
// ============================================

const handleResponse = async (response, defaultMessage) => {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Server returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok || result.success === false) {
    console.error("School API error:", {
      status: response.status,
      response: result,
    });

    throw new Error(
      result.message || `${defaultMessage} (${response.status})`
    );
  }

  return result;
};

// ============================================
// SCHOOL MANAGEMENT
// ============================================

// 1. Create school
export const createSchool = async (schoolData) => {
  const response = await fetch(`${API_URL}/api/schools`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(schoolData),
  });

  return handleResponse(response, "Failed to create school");
};

// 2. Get all schools
export const getSchools = async (params = {}) => {
  const queryParams = new URLSearchParams();

  queryParams.set("page", String(params.page ?? 1));
  queryParams.set("limit", String(params.limit ?? 10));

  if (params.search?.trim()) {
    queryParams.set("search", params.search.trim());
  }

  if (
    params.isActive !== "" &&
    params.isActive !== undefined &&
    params.isActive !== null
  ) {
    queryParams.set("isActive", String(params.isActive));
  }

  const response = await fetch(
    `${API_URL}/api/schools?${queryParams.toString()}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleResponse(response, "Failed to fetch schools");
};

// 3. Get school by ID
export const getSchoolById = async (id) => {
  const response = await fetch(`${API_URL}/api/schools/${id}`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response, "Failed to fetch school details");
};

// 4. Update school
export const updateSchool = async (id, schoolData) => {
  const response = await fetch(`${API_URL}/api/schools/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(schoolData),
  });

  return handleResponse(response, "Failed to update school");
};

// 5. Delete school
export const deleteSchool = async (id) => {
  const response = await fetch(`${API_URL}/api/schools/${id}`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response, "Failed to delete school");
};

// 6. Activate or deactivate school
export const updateSchoolStatus = async (id, isActive) => {
  const response = await fetch(`${API_URL}/api/schools/${id}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isActive }),
  });

  return handleResponse(response, "Failed to update school status");
};

// ============================================
// DEAN MANAGEMENT
// ============================================

// 7. Get all school deans
// GET /api/school-deans
export const getSchoolDeans = async (params = {}) => {
  const queryParams = new URLSearchParams();

  queryParams.set("page", String(params.page ?? 1));
  queryParams.set("limit", String(params.limit ?? 10));

  if (
    params.isActive !== "" &&
    params.isActive !== undefined &&
    params.isActive !== null
  ) {
    queryParams.set("isActive", String(params.isActive));
  }

  const response = await fetch(
    `${API_URL}/api/school-deans?${queryParams.toString()}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleResponse(response, "Failed to fetch school deans");
};

// 8. Get school dean by ID
// GET /api/school-deans/:id
export const getSchoolDeanById = async (id) => {
  const response = await fetch(
    `${API_URL}/api/school-deans/${encodeURIComponent(id)}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleResponse(response, "Failed to fetch school dean details");
};

// 9. Assign school dean
// POST /api/school-deans/assignments
export const assignSchoolDean = async (assignmentData) => {
  const response = await fetch(
    `${API_URL}/api/school-deans/assignments`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(assignmentData),
    }
  );

  return handleResponse(response, "Failed to assign school dean");
};
