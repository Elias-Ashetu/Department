
const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/api/student-preferences`;

const handleResponse = async (response) => {
  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`
    );
  }

  // Preserve pagination because it is outside result.data
  return {
    data: result.data ?? [],
    pagination: result.pagination ?? null,
    message: result.message ?? "",
  };
};

/**
 * GET /api/student-preferences/all
 * Retrieves student preference records with filters and pagination.
 */

export const getAllStudentPreferences = async (filters = {}) => {
  const params = new URLSearchParams();

  const allowedFilters = [
    "selectionPeriodId",
    "universityStudentId",
    "departmentId",
    "page",
    "limit",
  ];

  allowedFilters.forEach((key) => {
    const value = filters[key];

    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const response = await fetch(
    `${BASE_URL}/all?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleResponse(response);
};
