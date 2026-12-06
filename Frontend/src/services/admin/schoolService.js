
const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://department-selection-backend.onrender.com";

// Reusable response handler
const handleResponse = async (response, defaultMessage) => {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Server returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok) {
    console.error("School API error:", {
      status: response.status,
      response: result,
    });

    throw new Error(
      result.message || `${defaultMessage} (${response.status})`
    );
  }

  if (result.success === false) {
    throw new Error(result.message || defaultMessage);
  }

  return result;
};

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

  if (params.isActive !== "" && params.isActive !== undefined && params.isActive !== null) {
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
  console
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
