
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/final-allocation-versions`;

/**
 * Shared API request handler
 */
const request = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.error || "Something went wrong."
      );
    }

    return result;
  } catch (error) {
    throw new Error(error.message || "Unable to connect to the server.");
  }
};

/**
 * Create a final allocation version from an approved submission.
 */
export const createFinalAllocationVersion = async (submissionId) => {
  if (!submissionId) {
    throw new Error("Submission ID is required.");
  }

  return request(
    `${BASE_URL}/submissions/${submissionId}/create-version`,
    {
      method: "POST",
    }
  );
};

/**
 * Get a final allocation version by ID.
 */
export const getFinalAllocationVersionById = async (versionId) => {
  if (!versionId) {
    throw new Error("Final allocation version ID is required.");
  }

  return request(`${BASE_URL}/${versionId}`);
};

/**
 * Get all final allocation versions for a selection period.
 * Optional status: APPROVED, PUBLISHED, WITHDRAWN, SUPERSEDED.
 */
export const getFinalAllocationVersionsBySelectionPeriod = async (
  selectionPeriodId,
  filters = {}
) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period ID is required.");
  }

  const params = new URLSearchParams();

  if (filters.status && filters.status !== "ALL") {
    params.append("status", filters.status);
  }

  const queryString = params.toString();

  const url = `${BASE_URL}/selection-periods/${selectionPeriodId}${
    queryString ? `?${queryString}` : ""
  }`;

  return request(url);
};

/**
 * Get final allocation summary for a selection period.
 */
export const getFinalAllocationSummaryBySelectionPeriod = async (
  selectionPeriodId
) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period ID is required.");
  }

  return request(
    `${BASE_URL}/selection-periods/${selectionPeriodId}/summary`
  );
};

/**
 * Publish an approved final allocation version.
 */
export const publishFinalAllocationVersion = async (versionId) => {
  if (!versionId) {
    throw new Error("Final allocation version ID is required.");
  }

  return request(`${BASE_URL}/${versionId}/publish`, {
    method: "PATCH",
  });
};

/**
 * Withdraw a currently published final allocation version.
 */
export const withdrawFinalAllocationVersion = async (
  versionId,
  reason
) => {
  if (!versionId) {
    throw new Error("Final allocation version ID is required.");
  }

  if (!reason?.trim()) {
    throw new Error("Withdrawal reason is required.");
  }

  return request(`${BASE_URL}/${versionId}/withdraw`, {
    method: "PATCH",
    body: JSON.stringify({
      reason: reason.trim(),
    }),
  });
};
