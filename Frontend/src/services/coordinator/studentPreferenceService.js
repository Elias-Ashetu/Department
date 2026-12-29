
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

  return {
    data: result.data ?? [],
    pagination: result.pagination ?? null,
    message: result.message ?? "",
  };
};

/**
 * GET /api/student-preferences/all
 * Retrieves student preferences with filters and pagination.
 */
export const getAllStudentPreferences = async (filters = {}) => {
  const params = new URLSearchParams();

  const allowedFilters = [
    "selectionPeriodId",
    "studentUniversityId",
    "departmentId",
    "page",
    "limit",
  ];

  allowedFilters.forEach((key) => {
    const value = filters[key];

    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value).trim());
    }
  });

  const queryString = params.toString();
  const requestUrl = `${BASE_URL}/all${
    queryString ? `?${queryString}` : ""
  }`;

  console.log("Student preferences API request:", requestUrl);

  const response = await fetch(requestUrl, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  const result = await handleResponse(response);

  console.log("Student preferences API response:", result);

  return result;
};
