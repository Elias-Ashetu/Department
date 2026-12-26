
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/allocation-runs`;
const SELECTION_PERIOD_URL = `${API_URL}/api/selection-periods`;
const ALLOCATION_RESULTS_URL = `${API_URL}/api/allocation-results`;
const SUBMISSION_URL = `${API_URL}/api/allocation-submissions`;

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
  const data = await apiRequest(
    BASE_URL,
    { method: "GET" }
  );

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
  const params = new URLSearchParams();

  if (filters.academicYearId) {
    params.append("academicYearId", filters.academicYearId);
  }

  if (filters.status) {
    params.append("status", filters.status);
  }

  if (filters.type) {
    params.append("type", filters.type);
  }

  params.append("page", filters.page || 1);
  params.append("limit", filters.limit || 100);

  const data = await apiRequest(
    `${SELECTION_PERIOD_URL}?${params.toString()}`
  );

  return normalizeArray(data);
};

/* -------------------- ALLOCATION RESULTS -------------------- */

// GET /api/allocation-results/runs/:allocationRunId/results
export const getAllocationResultsByRunId = async (
  allocationRunId
) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  return apiRequest(
    `${ALLOCATION_RESULTS_URL}/runs/${allocationRunId}/results`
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

  return apiRequest(`${SUBMISSION_URL}/${submissionId}`);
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

  console.log("ALLOCATION SUBMISSIONS RESPONSE:", {
    totalRuns: allocationRuns.length,
    totalSubmissions: submissions.length,
    submissions,
    failedRuns,
  });

  return {
    submissions,
    totalRuns: allocationRuns.length,
    failedRuns,
  };
};
