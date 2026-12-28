const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://department-selection-backend.onrender.com";

const BASE_URL = `${API_URL}/api/dean-allocation-results/my-school`;

// Reusable response handler
const handleResponse = async (response, defaultMessage) => {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || defaultMessage);
  }

  return result;
};

// Reusable GET request
const getRequest = async (url, defaultMessage) => {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response, defaultMessage);
};

// 1. Get published allocation results for the Dean's school
export const getMySchoolAllocationResults = async () => {
  return getRequest(
    BASE_URL,
    "Failed to retrieve published allocation results."
  );
};

// 2. Get published allocation summary for the Dean's school
export const getMySchoolAllocationSummary = async () => {
  return getRequest(
    `${BASE_URL}/summary`,
    "Failed to retrieve published allocation summary."
  );
};

// 3. Get published allocation results for a specific department
export const getMySchoolDepartmentAllocationResults = async (
  departmentId
) => {
  if (!departmentId || !departmentId.trim()) {
    throw new Error("A valid department ID is required.");
  }

  return getRequest(
    `${BASE_URL}/departments/${encodeURIComponent(departmentId)}`,
    "Failed to retrieve department allocation results."
  );
};