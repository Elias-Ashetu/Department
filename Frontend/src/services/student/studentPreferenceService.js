
const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://department-selection-backend.onrender.com";

const PREFERENCES_URL = `${API_URL}/api/student-preferences`;
const STUDENT_RESULTS_URL = `${API_URL}/api/student-results`;

// ==========================================
// COMMON RESPONSE HANDLER
// ==========================================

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
    throw new Error(
      result?.message ||
        result?.error ||
        defaultMessage ||
        "Something went wrong. Please try again."
    );
  }

  return result;
};

// ==========================================
// COMMON QUERY STRING BUILDER
// ==========================================

const buildQueryString = (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  return query.toString();
};

// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

const request = async (url, options = {}, defaultMessage) => {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });

  return handleResponse(response, defaultMessage);
};

// ======================================================
// STUDENT PREFERENCE APIs
// ======================================================

// GET /api/student-preferences/selection-periods/:id/departments

export const getAvailableDepartments = async (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Selection period is required.");
  }

  const result = await request(
    `${PREFERENCES_URL}/selection-periods/${selectionPeriodId}/departments`,
    { method: "GET" },
    "Failed to load available departments."
  );

  if (!Array.isArray(result?.data)) {
    throw new Error(
      "The server returned an unexpected departments response."
    );
  }

  return result.data.map((department) => {
    const approvedConfig = (
      department.selectionConfigs || []
    ).find((config) => config.status === "APPROVED");

    return {
      ...department,
      selectionConfig: approvedConfig || null,
      approvedCapacity:
        approvedConfig?.approvedCapacity ?? null,
      femaleQuotaPercentage:
        approvedConfig?.femaleQuotaPercentage ?? null,
      eligibilityRequirements:
        approvedConfig?.eligibilityRequirements ?? null,
    };
  });
};

// POST /api/student-preferences

export const submitStudentPreferences = async (data) => {
  return request(
    PREFERENCES_URL,
    {
      method: "POST",
      body: JSON.stringify({
        selectionPeriodId: data.selectionPeriodId,
        preferences: data.preferences,
        lateRequestId: data.lateRequestId ?? null,
      }),
    },
    "Failed to submit preferences."
  );
};

// PATCH /api/student-preferences

export const updateStudentPreferences = async (data) => {
  return request(
    PREFERENCES_URL,
    {
      method: "PATCH",
      body: JSON.stringify({
        selectionPeriodId: data.selectionPeriodId,
        preferences: data.preferences.map((preference) => ({
          departmentId: preference.departmentId,
        })),
        reason: data.reason,
        lateRequestId: data.lateRequestId ?? null,
      }),
    },
    "Failed to update preferences."
  );
};

// GET /api/student-preferences/my

export const getMyPreferences = async ({
  selectionPeriodId,
  page = 1,
  limit = 10,
} = {}) => {
  const queryString = buildQueryString({
    selectionPeriodId,
    page,
    limit,
  });

  return request(
    `${PREFERENCES_URL}/my${queryString ? `?${queryString}` : ""}`,
    { method: "GET" },
    "Failed to load your submitted preferences."
  );
};

// GET /api/student-preferences/my/history

export const getMyPreferenceHistory = async ({
  selectionPeriodId,
  page = 1,
  limit = 10,
} = {}) => {
  const queryString = buildQueryString({
    selectionPeriodId,
    page,
    limit,
  });

  return request(
    `${PREFERENCES_URL}/my/history${queryString ? `?${queryString}` : ""}`,
    { method: "GET" },
    "Failed to load preference history."
  );
};

// POST /api/student-preferences/late-requests

export const createLatePreferenceRequest = async (data) => {
  return request(
    `${PREFERENCES_URL}/late-requests`,
    {
      method: "POST",
      body: JSON.stringify({
        selectionPeriodId: data.selectionPeriodId,
        reason: data.reason,
      }),
    },
    "Failed to submit late preference request."
  );
};

// ======================================================
// STUDENT PLACEMENT RESULT APIs
// ======================================================

// GET /api/student-results/my

export const getMyLatestAllocation = async () => {
  return request(
    `${STUDENT_RESULTS_URL}/my`,
    { method: "GET" },
    "Failed to load your latest placement result."
  );
};

// GET /api/student-results/my/details

export const getMyAllocationDetails = async () => {
  return request(
    `${STUDENT_RESULTS_URL}/my/details`,
    { method: "GET" },
    "Failed to load your placement result details."
  );
};

// GET /api/student-results/my/history

export const getMyAllocationHistory = async () => {
  return request(
    `${STUDENT_RESULTS_URL}/my/history`,
    { method: "GET" },
    "Failed to load your placement history."
  );
};
