
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/selection-periods`;

/**
 * Shared API request handler
 */
const request = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage =
        result.errors?.join(", ") ||
        result.message ||
        "Something went wrong. Please try again.";

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = result;

      throw error;
    }

    return result;
  } catch (error) {
    console.error("Selection Period API Error:", error);
    throw error;
  }
};

/**
 * Get all selection periods
 *
 * Optional filters:
 * academicYearId, status, type, page, limit
 */
export const getSelectionPeriods = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const queryString = params.toString();

  const url = queryString
    ? `${BASE_URL}?${queryString}`
    : BASE_URL;

  return request(url);
};

/**
 * Get selection period by ID
 */
export const getSelectionPeriodById = (id) => {
  return request(`${BASE_URL}/${id}`);
};

/**
 * Create a selection period
 * Initial status: DRAFT
 */
export const createSelectionPeriod = (periodData) => {
  return request(BASE_URL, {
    method: "POST",
    body: JSON.stringify(periodData),
  });
};

/**
 * Update a selection period
 *
 * PATCH /api/selection-periods/:id
 *
 * Only DRAFT and UPCOMING selection periods can be updated.
 */
export const updateSelectionPeriod = (id, periodData) => {
  if (!id) {
    throw new Error("Selection period ID is required.");
  }

  return request(`${BASE_URL}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(periodData),
  });
};

/**
 * Shared lifecycle action handler
 */
const updateSelectionPeriodStatus = (id, action) => {
  return request(`${BASE_URL}/${id}/${action}`, {
    method: "PATCH",
  });
};

/**
 * Publish: DRAFT -> UPCOMING
 */
export const publishSelectionPeriod = (id) => {
  return updateSelectionPeriodStatus(id, "publish");
};

/**
 * Open: UPCOMING -> OPEN
 */
export const openSelectionPeriod = (id) => {
  return updateSelectionPeriodStatus(id, "open");
};

/**
 * Close: OPEN -> CLOSED
 */
export const closeSelectionPeriod = (id) => {
  return updateSelectionPeriodStatus(id, "close");
};

/**
 * Complete: CLOSED -> COMPLETED
 */
export const completeSelectionPeriod = (id) => {
  return updateSelectionPeriodStatus(id, "complete");
};

/**
 * Cancel a selection period
 */
export const cancelSelectionPeriod = (id) => {
  return updateSelectionPeriodStatus(id, "cancel");
};
