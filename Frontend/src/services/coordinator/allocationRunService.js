
const API_URL = import.meta.env.VITE_API_URL;

const BASE_URL = `${API_URL}/api/allocation-runs`;
const SELECTION_PERIOD_URL = `${API_URL}/api/selection-periods`;
const ALLOCATION_RESULTS_URL = `${API_URL}/api/allocation-results`;
const SUBMISSION_URL = `${API_URL}/api/allocation-submissions`;

const getErrorMessage = (result, fallback) => {
  if (Array.isArray(result.errors) && result.errors.length > 0) {
    return result.errors
      .map((error) =>
        typeof error === "string" ? error : error.message
      )
      .filter(Boolean)
      .join(", ");
  }

  return result.message || fallback;
};

const handleResponse = async (response, fallback) => {
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(getErrorMessage(result, fallback));
  }

  return result.data;
};

// GET /api/allocation-runs
export const getAllocationRuns = async () => {
  const response = await fetch(BASE_URL, {
    method: "GET",
    credentials: "include",
  });

  const data = await handleResponse(
    response,
    "Failed to fetch allocation runs."
  );

  if (Array.isArray(data)) return data;

  return Array.isArray(data?.data) ? data.data : [];
};

// GET /api/allocation-runs/:runId
export const getAllocationRunById = async (runId) => {
  if (!runId) {
    throw new Error("Allocation run ID is required.");
  }

  const data = await fetch(`${BASE_URL}/${runId}`, {
    method: "GET",
    credentials: "include",
  });

  return handleResponse(
    data,
    "Failed to fetch allocation run details."
  );
};

// POST /api/allocation-runs
export const createAllocationRun = async (selectionPeriodId) => {
  if (!selectionPeriodId) {
    throw new Error("Please select a selection period.");
  }

  const response = await fetch(BASE_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      selectionPeriodId,
    }),
  });

  return handleResponse(
    response,
    "Failed to create allocation run."
  );
};

// POST /api/allocation-runs/:runId/execute
export const executeAllocationRun = async (runId) => {
  if (!runId) {
    throw new Error("Allocation run ID is required.");
  }

  const response = await fetch(`${BASE_URL}/${runId}/execute`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return handleResponse(
    response,
    "Failed to execute allocation run."
  );
};

// GET /api/selection-periods
export const getSelectionPeriods = async (filters = {}) => {
  const queryParams = new URLSearchParams();

  if (filters.academicYearId) {
    queryParams.append("academicYearId", filters.academicYearId);
  }

  if (filters.status) {
    queryParams.append("status", filters.status);
  }

  if (filters.type) {
    queryParams.append("type", filters.type);
  }

  queryParams.append("page", filters.page || 1);
  queryParams.append("limit", filters.limit || 100);

  const response = await fetch(
    `${SELECTION_PERIOD_URL}?${queryParams.toString()}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  const data = await handleResponse(
    response,
    "Failed to fetch selection periods."
  );

  return Array.isArray(data?.data) ? data.data : [];
};

// GET /api/allocation-results/runs/:allocationRunId/results
export const getAllocationResultsByRunId = async (allocationRunId) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  const response = await fetch(
    `${ALLOCATION_RESULTS_URL}/runs/${allocationRunId}/results`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  return handleResponse(
    response,
    "Failed to fetch allocation results."
  );
};

// POST /api/allocation-submissions/allocation-runs/:allocationRunId/submit
export const submitAllocationRun = async (
  allocationRunId,
  comment = ""
) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  const response = await fetch(
    `${SUBMISSION_URL}/allocation-runs/${allocationRunId}/submit`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ comment }),
    }
  );

  return handleResponse(
    response,
    "Failed to submit allocation run."
  );
};

// GET /api/allocation-submissions/allocation-runs/:allocationRunId/submissions
export const getAllocationSubmissions = async (allocationRunId) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  const response = await fetch(
    `${SUBMISSION_URL}/allocation-runs/${allocationRunId}/submissions`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  return handleResponse(
    response,
    "Failed to retrieve allocation submissions."
  );
};

// GET /api/allocation-submissions/:submissionId
export const getAllocationSubmissionById = async (submissionId) => {
  if (!submissionId) {
    throw new Error("Submission ID is required.");
  }

  const response = await fetch(
    `${SUBMISSION_URL}/${submissionId}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  return handleResponse(
    response,
    "Failed to retrieve allocation submission."
  );
};

// Get submission histories across all allocation runs
export const getAllAllocationSubmissions = async () => {
  const allocationRuns = await getAllocationRuns();

  const historyRequests = await Promise.allSettled(
    allocationRuns.map(async (run) => {
      const history = await getAllocationSubmissions(run.id);

      return {
        allocationRun: history.allocationRun || run,
        submissions: Array.isArray(history.submissions)
          ? history.submissions
          : [],
      };
    })
  );

  const submissions = [];
  const failedRuns = [];

  historyRequests.forEach((request, index) => {
    if (request.status === "fulfilled") {
      const {
        allocationRun,
        submissions: runSubmissions,
      } = request.value;

      runSubmissions.forEach((submission) => {
        submissions.push({
          ...submission,
          allocationRun,
        });
      });
    } else {
      failedRuns.push({
        allocationRunId: allocationRuns[index].id,
        message:
          request.reason?.message ||
          "Failed to load submissions.",
      });
    }
  });

  submissions.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return {
    submissions,
    failedRuns,
  };
};
