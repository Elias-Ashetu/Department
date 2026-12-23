
const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/api/allocation-workflow`;

/**
 * Handles API responses and extracts response data.
 */
const handleResponse = async (response) => {
  let result = {};

  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
        `Allocation workflow request failed with status ${response.status}.`
    );
  }

  return result.data ?? result;
};

/**
 * Sends authenticated requests to the allocation workflow API.
 */
const request = async (url) => {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  return handleResponse(response);
};

/**
 * GET /api/allocation-workflow/overview
 * Retrieves the overall allocation workflow dashboard.
 */
export const getAllocationWorkflowOverview = async () => {
  return request(`${BASE_URL}/overview`);
};

/**
 * GET /api/allocation-workflow/period/:selectionPeriodId
 * Retrieves allocation workflow details for a selection period.
 */
export const getAllocationWorkflowByPeriod = async (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period ID is required.");
  }

  return request(
    `${BASE_URL}/period/${encodeURIComponent(selectionPeriodId)}`
  );
};

/**
 * GET /api/allocation-workflow/pending-actions
 * Retrieves pending workflow actions.
 */
export const getAllocationWorkflowPendingActions = async () => {
  return request(`${BASE_URL}/pending-actions`);
};

/**
 * GET /api/allocation-workflow/statistics/:selectionPeriodId
 * Retrieves allocation statistics for a selection period.
 */
export const getAllocationWorkflowStatistics = async (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period ID is required.");
  }

  return request(
    `${BASE_URL}/statistics/${encodeURIComponent(selectionPeriodId)}`
  );
};
