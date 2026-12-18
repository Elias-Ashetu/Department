
const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://department-selection-backend.onrender.com";

const BASE_URL = `${API_URL}/api/department-selection-configs`;

// Reusable response handler
const handleResponse = async (response, defaultMessage) => {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok) {
    throw new Error(result.message || defaultMessage);
  }

  return result;
};

// Get all department selection configurations
export const getDepartmentConfigurations = async (filters = {}) => {
  const params = new URLSearchParams();

  const allowedFilters = [
    "selectionPeriodId",
    "departmentId",
    "status",
    "page",
    "limit",
    "sortBy",
    "sortOrder",
  ];

  allowedFilters.forEach((key) => {
    const value = filters[key];

    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const queryString = params.toString();

  const response = await fetch(
    `${BASE_URL}${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    }
  );

  return handleResponse(
    response,
    "Failed to retrieve department configurations."
  );
};

// Approve department selection configuration

export const approveDepartmentConfiguration = async (
  id,
  approvedCapacity
) => {
  const response = await fetch(`${BASE_URL}/${id}/approve`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
  approvedCapacity: Number(approvedCapacity),
}),
  });

  return handleResponse(
    response,
    "Failed to approve department configuration."
  );
};

// Reject department selection configuration
export const rejectDepartmentConfiguration = async (
  id,
  reason
) => {
  const response = await fetch(`${BASE_URL}/${id}/reject`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(reason.trim()),
  });

  return handleResponse(
    response,
    "Failed to reject department configuration."
  );
};
