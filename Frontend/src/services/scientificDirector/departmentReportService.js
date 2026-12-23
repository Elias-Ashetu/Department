
const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/api/department-reports`;

/**
 * Shared Department Report API request handler
 */
const request = async (url) => {
  try {
    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success === false) {
      const errorMessage =
        result.errors?.join(", ") ||
        result.message ||
        "Failed to retrieve department report.";

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = result;

      throw error;
    }

    return result;
  } catch (error) {
    console.error("Department Report API Error:", error);
    throw error;
  }
};

/**
 * Get overall department summary
 *
 * GET /api/department-reports/summary
 */
export const getDepartmentSummary = () => {
  return request(`${BASE_URL}/summary`);
};

/**
 * Get department allocation report
 *
 * GET /api/department-reports/allocation/:selectionPeriodId
 */
export const getDepartmentAllocationReport = (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period ID is required.");
  }

  return request(
    `${BASE_URL}/allocation/${encodeURIComponent(selectionPeriodId)}`
  );
};

/**
 * Get department capacity report
 *
 * GET /api/department-reports/capacity/:selectionPeriodId
 */
export const getDepartmentCapacityReport = (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period ID is required.");
  }

  return request(
    `${BASE_URL}/capacity/${encodeURIComponent(selectionPeriodId)}`
  );
};

/**
 * Get individual department report
 *
 * GET /api/department-reports/department/:departmentId
 *
 * Optional query parameter: selectionPeriodId
 */
export const getDepartmentDetailReport = (
  departmentId,
  selectionPeriodId
) => {
  if (!departmentId) {
    throw new Error("Department ID is required.");
  }

  const params = new URLSearchParams();

  if (selectionPeriodId) {
    params.set("selectionPeriodId", selectionPeriodId);
  }

  const queryString = params.toString();

  const url = `${BASE_URL}/department/${encodeURIComponent(departmentId)}${
    queryString ? `?${queryString}` : ""
  }`;

  return request(url);
};
