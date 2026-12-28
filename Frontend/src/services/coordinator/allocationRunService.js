
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/allocation-runs`;
const SELECTION_PERIOD_URL = `${API_URL}/api/selection-periods`;
const ALLOCATION_RESULTS_URL = `${API_URL}/api/allocation-results`;
const SUBMISSION_URL = `${API_URL}/api/allocation-submissions`;
const ADJUSTMENTS_URL = `${API_URL}/api/allocation-adjustments`;

/* -------------------- RESPONSE HELPERS -------------------- */

const getErrorMessage = (result, fallback) => {
  if (Array.isArray(result?.errors) && result.errors.length > 0) {
    return result.errors
      .map((error) =>
        typeof error === "string"
          ? error
          : error.message || "Request failed"
      )
      .join(", ");
  }

  return result?.message || fallback;
};

const handleResponse = async (response, fallback) => {
  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(
      getErrorMessage(
        result,
        `${fallback} (HTTP ${response.status})`
      )
    );
  }

  return result?.data ?? result;
};

const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });

  return handleResponse(response, "API request failed.");
};

const buildQueryParams = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.append(key, value);
    }
  });

  return params.toString();
};

/* -------------------- NORMALIZERS -------------------- */

const normalizeArray = (value) => {
  if (Array.isArray(value)) return value;

  if (Array.isArray(value?.data)) return value.data;

  if (Array.isArray(value?.submissions)) {
    return value.submissions;
  }

  if (Array.isArray(value?.data?.submissions)) {
    return value.data.submissions;
  }

  return [];
};

const normalizeSubmissionResponse = (response, run) => {
  const data = response?.data ?? response;
  const submissions = normalizeArray(data);

  const allocationRun =
    data?.allocationRun ||
    response?.allocationRun ||
    run;

  return submissions.map((submission) => ({
    ...submission,
    allocationRun:
      submission.allocationRun || allocationRun,
  }));
};

/* -------------------- ALLOCATION RUNS -------------------- */

// GET /api/allocation-runs
export const getAllocationRuns = async () => {
  const data = await apiRequest(BASE_URL);

  return normalizeArray(data);
};

// GET /api/allocation-runs/:runId
export const getAllocationRunById = async (runId) => {
  if (!runId) {
    throw new Error("Allocation run ID is required.");
  }

  return apiRequest(`${BASE_URL}/${runId}`);
};

// POST /api/allocation-runs
export const createAllocationRun = async (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Please select a selection period.");
  }

  return apiRequest(BASE_URL, {
    method: "POST",
    body: JSON.stringify({ selectionPeriodId }),
  });
};

// POST /api/allocation-runs/:runId/execute
export const executeAllocationRun = async (runId) => {
  if (!runId) {
    throw new Error("Allocation run ID is required.");
  }

  return apiRequest(`${BASE_URL}/${runId}/execute`, {
    method: "POST",
  });
};

/* -------------------- SELECTION PERIODS -------------------- */

// GET /api/selection-periods
export const getSelectionPeriods = async (filters = {}) => {
  const params = buildQueryParams({
    academicYearId: filters.academicYearId,
    status: filters.status,
    type: filters.type,
    page: filters.page || 1,
    limit: filters.limit || 100,
  });

  const data = await apiRequest(
    `${SELECTION_PERIOD_URL}?${params}`
  );

  return normalizeArray(data);
};

/* -------------------- ALLOCATION RESULTS -------------------- */

// GET /api/allocation-results/runs/:allocationRunId/results
// Supports pagination.
export const getAllocationResultsByRunId = async (
  allocationRunId,
  filters = {}
) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  const params = buildQueryParams({
    page: filters.page || 1,
    limit: filters.limit || 20,
  });

  return apiRequest(
    `${ALLOCATION_RESULTS_URL}/runs/${allocationRunId}/results?${params}`
  );
};

/* -------------------- ALLOCATION ADJUSTMENTS -------------------- */

// GET /api/allocation-adjustments/runs/:allocationRunId/candidates
export const getAllocationAdjustmentCandidates = async (
  allocationRunId,
  filters = {}
) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  const params = buildQueryParams({
    departmentId: filters.departmentId,
    status: filters.status,
    search: filters.search,
  });

  const query = params ? `?${params}` : "";

  return apiRequest(
    `${ADJUSTMENTS_URL}/runs/${allocationRunId}/candidates${query}`
  );
};

// GET /api/allocation-adjustments/runs/:allocationRunId/students/:studentId/details
export const getAllocationAdjustmentStudentDetails = async (
  allocationRunId,
  studentId
) => {
  if (!allocationRunId || !studentId) {
    throw new Error(
      "Allocation run ID and student ID are required."
    );
  }

  return apiRequest(
    `${ADJUSTMENTS_URL}/runs/${allocationRunId}/students/${studentId}/details`
  );
};

// PATCH /api/allocation-adjustments/runs/:allocationRunId/students/:studentId/adjust
export const adjustStudentDepartment = async (
  allocationRunId,
  studentId,
  newDepartmentId,
  reason
) => {
  if (!allocationRunId || !studentId || !newDepartmentId) {
    throw new Error(
      "Allocation run ID, student ID and new department ID are required."
    );
  }

  if (!reason?.trim()) {
    throw new Error("Please provide an adjustment reason.");
  }

  return apiRequest(
    `${ADJUSTMENTS_URL}/runs/${allocationRunId}/students/${studentId}/adjust`,
    {
      method: "PATCH",
      body: JSON.stringify({
        newDepartmentId,
        reason: reason.trim(),
      }),
    }
  );
};

// PATCH /api/allocation-adjustments/runs/:allocationRunId/students/:studentId/reallocate
export const reallocateStudent = async (
  allocationRunId,
  studentId,
  departmentId,
  reason
) => {
  if (!allocationRunId || !studentId || !departmentId) {
    throw new Error(
      "Allocation run ID, student ID and department ID are required."
    );
  }

  if (!reason?.trim()) {
    throw new Error("Please provide a reallocation reason.");
  }

  return apiRequest(
    `${ADJUSTMENTS_URL}/runs/${allocationRunId}/students/${studentId}/reallocate`,
    {
      method: "PATCH",
      body: JSON.stringify({
        departmentId,
        reason: reason.trim(),
      }),
    }
  );
};

// PATCH /api/allocation-adjustments/runs/:allocationRunId/students/:studentId/unallocate
export const unallocateStudent = async (
  allocationRunId,
  studentId,
  reason
) => {
  if (!allocationRunId || !studentId) {
    throw new Error(
      "Allocation run ID and student ID are required."
    );
  }

  if (!reason?.trim()) {
    throw new Error("Please provide an unallocation reason.");
  }

  return apiRequest(
    `${ADJUSTMENTS_URL}/runs/${allocationRunId}/students/${studentId}/unallocate`,
    {
      method: "PATCH",
      body: JSON.stringify({
        reason: reason.trim(),
      }),
    }
  );
};

/* -------------------- ADJUSTMENT HISTORY -------------------- */

// GET /api/allocation-adjustments/history
export const getAllocationAdjustmentHistory = async (
  filters = {}
) => {
  const params = buildQueryParams({
    allocationRunId: filters.allocationRunId,
    studentId: filters.studentId,
    departmentId: filters.departmentId,
    adjustedBy: filters.adjustedBy,
  });

  const query = params ? `?${params}` : "";

  return apiRequest(
    `${ADJUSTMENTS_URL}/history${query}`
  );
};

// GET /api/allocation-adjustments/students/:studentId/history
export const getStudentAdjustmentHistory = async (
  studentId,
  allocationRunId
) => {
  if (!studentId) {
    throw new Error("Student ID is required.");
  }

  const params = buildQueryParams({ allocationRunId });
  const query = params ? `?${params}` : "";

  return apiRequest(
    `${ADJUSTMENTS_URL}/students/${studentId}/history${query}`
  );
};

// GET /api/allocation-adjustments/history/:adjustmentId
export const getAllocationAdjustmentById = async (
  adjustmentId
) => {
  if (!adjustmentId) {
    throw new Error("Adjustment ID is required.");
  }

  return apiRequest(
    `${ADJUSTMENTS_URL}/history/${adjustmentId}`
  );
};

/* -------------------- SUBMISSIONS -------------------- */

// POST /api/allocation-submissions/allocation-runs/:id/submit
export const submitAllocationRun = async (
  allocationRunId,
  comment = ""
) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  return apiRequest(
    `${SUBMISSION_URL}/allocation-runs/${allocationRunId}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ comment }),
    }
  );
};

// GET /api/allocation-submissions/allocation-runs/:id/submissions
export const getAllocationSubmissions = async (
  allocationRunId
) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  return apiRequest(
    `${SUBMISSION_URL}/allocation-runs/${allocationRunId}/submissions`
  );
};

// GET /api/allocation-submissions/:submissionId
export const getAllocationSubmissionById = async (
  submissionId
) => {
  if (!submissionId) {
    throw new Error("Submission ID is required.");
  }

  return apiRequest(
    `${SUBMISSION_URL}/${submissionId}`
  );
};

/* -------------------- ALL SUBMISSION HISTORY -------------------- */

export const getAllAllocationSubmissions = async () => {
  const allocationRuns = await getAllocationRuns();

  const results = await Promise.allSettled(
    allocationRuns.map(async (run) => {
      const response = await getAllocationSubmissions(run.id);

      return normalizeSubmissionResponse(response, run);
    })
  );

  const submissions = [];
  const failedRuns = [];

  results.forEach((result, index) => {
    const run = allocationRuns[index];

    if (result.status === "fulfilled") {
      submissions.push(...result.value);
    } else {
      console.error(
        `Failed to load submissions for run ${run.id}:`,
        result.reason
      );

      failedRuns.push({
        allocationRunId: run.id,
        runNumber: run.runNumber,
        message:
          result.reason?.message ||
          "Failed to load submissions.",
      });
    }
  });

  submissions.sort(
    (a, b) =>
      new Date(b.submittedAt || b.createdAt || 0) -
      new Date(a.submittedAt || a.createdAt || 0)
  );

  return {
    submissions,
    totalRuns: allocationRuns.length,
    failedRuns,
  };
};
