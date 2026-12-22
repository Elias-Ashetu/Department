
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/allocation-scoring-configs`;

/**
 * Shared API request handler
 */
const request = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body && { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });

    const result =
      response.status === 204 ? null : await response.json();

    if (!response.ok || result?.success === false) {
      const validationErrors = result?.errors;

      const message = Array.isArray(validationErrors)
        ? validationErrors.join(" ")
        : result?.message || "Something went wrong. Please try again.";

      const error = new Error(message);
      error.status = response.status;
      error.errors = validationErrors || [];
      error.response = result;

      throw error;
    }

    return result?.data ?? result;
  } catch (error) {
    if (error.status) {
      throw error;
    }

    throw new Error(
      error.message || "Unable to connect to the server."
    );
  }
};

const jsonBody = (data) => JSON.stringify(data);

/**
 * Create initial scoring configuration
 * POST /api/allocation-scoring-configs
 */
export const createAllocationScoringConfig = (data) =>
  request(BASE_URL, {
    method: "POST",
    body: jsonBody(data),
  });

/**
 * Get scoring configuration by selection period
 * GET /api/allocation-scoring-configs/selection-period/:selectionPeriodId
 */
export const getScoringConfigBySelectionPeriod = (selectionPeriodId) =>
  request(
    `${BASE_URL}/selection-period/${encodeURIComponent(selectionPeriodId)}`
  );

/**
 * Get scoring configuration by ID
 * GET /api/allocation-scoring-configs/:configId
 */
export const getScoringConfigById = (configId) =>
  request(`${BASE_URL}/${encodeURIComponent(configId)}`);

/**
 * Update main scoring configuration
 * PATCH /api/allocation-scoring-configs/:configId
 */
export const updateAllocationScoringConfig = (configId, data) =>
  request(`${BASE_URL}/${encodeURIComponent(configId)}`, {
    method: "PATCH",
    body: jsonBody(data),
  });

/**
 * Add preference scores
 * POST /api/allocation-scoring-configs/:configId/preference-scores
 */
export const addPreferenceScores = (configId, preferenceScores) =>
  request(
    `${BASE_URL}/${encodeURIComponent(configId)}/preference-scores`,
    {
      method: "POST",
      body: jsonBody({ preferenceScores }),
    }
  );

/**
 * Update preference score
 * PATCH /api/allocation-scoring-configs/:configId/preference-scores/:scoreId
 */
export const updatePreferenceScore = (configId, scoreId, data) =>
  request(
    `${BASE_URL}/${encodeURIComponent(configId)}/preference-scores/${encodeURIComponent(scoreId)}`,
    {
      method: "PATCH",
      body: jsonBody(data),
    }
  );

/**
 * Delete preference score
 * DELETE /api/allocation-scoring-configs/:configId/preference-scores/:scoreId
 */
export const deletePreferenceScore = (configId, scoreId) =>
  request(
    `${BASE_URL}/${encodeURIComponent(configId)}/preference-scores/${encodeURIComponent(scoreId)}`,
    {
      method: "DELETE",
    }
  );

/**
 * Add additional scoring rules
 * POST /api/allocation-scoring-configs/:configId/additional-rules
 */
export const addAdditionalRules = (configId, additionalRules) =>
  request(
    `${BASE_URL}/${encodeURIComponent(configId)}/additional-rules`,
    {
      method: "POST",
      body: jsonBody({ additionalRules }),
    }
  );

/**
 * Update additional scoring rule
 * PATCH /api/allocation-scoring-configs/:configId/additional-rules/:ruleId
 */
export const updateAdditionalRule = (configId, ruleId, data) =>
  request(
    `${BASE_URL}/${encodeURIComponent(configId)}/additional-rules/${encodeURIComponent(ruleId)}`,
    {
      method: "PATCH",
      body: jsonBody(data),
    }
  );

/**
 * Delete additional scoring rule
 * DELETE /api/allocation-scoring-configs/:configId/additional-rules/:ruleId
 */
export const deleteAdditionalRule = (configId, ruleId) =>
  request(
    `${BASE_URL}/${encodeURIComponent(configId)}/additional-rules/${encodeURIComponent(ruleId)}`,
    {
      method: "DELETE",
    }
  );
