
const API_URL = import.meta.env.VITE_API_URL;

const RUNS_URL = `${API_URL}/api/allocation-runs`;
const SUBMISSIONS_URL = `${API_URL}/api/allocation-submissions`;

const getErrorMessage = (result) => {
  if (Array.isArray(result?.errors)) {
    return result.errors
      .map((error) =>
        typeof error === "string"
          ? error
          : error.message ||
            `${error.field || "Error"}: ${error.message || ""}`
      )
      .join(", ");
  }

  return (
    result?.message ||
    "Something went wrong. Please try again."
  );
};

const request = async (url, options = {}) => {
  try {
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

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result?.success === false) {
      throw new Error(getErrorMessage(result));
    }

    return result;
  } catch (error) {
    console.error("Allocation Submission API Error:", error);
    throw error;
  }
};

// Extract an array from supported API response structures.
const extractArray = (response, keys = []) => {
  const candidates = [
    response,
    response?.data,
    response?.data?.data,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }

    for (const key of keys) {
      if (Array.isArray(candidate?.[key])) {
        return candidate[key];
      }
    }
  }

  return [];
};

/**
 * GET /api/allocation-runs
 */
export const getAllocationRuns = () => {
  return request(RUNS_URL);
};

/**
 * GET /api/allocation-submissions/allocation-runs/:allocationRunId/submissions
 */
export const getSubmissionsByRunId = (allocationRunId) => {
  if (!allocationRunId) {
    throw new Error("Allocation run ID is required.");
  }

  return request(
    `${SUBMISSIONS_URL}/allocation-runs/${allocationRunId}/submissions`
  );
};

/**
 * GET /api/allocation-submissions/:submissionId
 */
export const getAllocationSubmissionById = (submissionId) => {
  if (!submissionId) {
    throw new Error("Submission ID is required.");
  }

  return request(`${SUBMISSIONS_URL}/${submissionId}`);
};

/**
 * PATCH /api/allocation-submissions/:submissionId/review
 */
export const reviewAllocationSubmission = (
  submissionId,
  reviewData
) => {
  if (!submissionId) {
    throw new Error("Submission ID is required.");
  }

  return request(`${SUBMISSIONS_URL}/${submissionId}/review`, {
    method: "PATCH",
    body: JSON.stringify(reviewData),
  });
};

/**
 * Aggregate submissions belonging to allocation runs.
 */
export const getAllAllocationSubmissions = async () => {
  const runsResponse = await getAllocationRuns();

  const runs = extractArray(runsResponse, ["runs"]);

  const results = await Promise.allSettled(
    runs.map(async (run) => {
      const response = await getSubmissionsByRunId(run.id);

      // Supports:
      // { data: { submissions: [] } }
      // { data: [] }
      // { submissions: [] }
      // { data: { data: [] } }
      const runSubmissions = extractArray(response, [
        "submissions",
        "allocationSubmissions",
        "items",
      ]);

      const responseData =
        response?.data?.data ?? response?.data ?? response;

      const allocationRun =
        responseData?.allocationRun || run;

      return runSubmissions.map((submission) => ({
        ...submission,
        allocationRun,
      }));
    })
  );

  const submissions = [];
  const failedRuns = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      submissions.push(...result.value);
    } else {
      failedRuns.push({
        runId: runs[index]?.id,
        runNumber: runs[index]?.runNumber,
        error:
          result.reason?.message ||
          "Unable to load submissions.",
      });
    }
  });

  submissions.sort(
    (a, b) =>
      new Date(b.submittedAt || b.createdAt || 0).getTime() -
      new Date(a.submittedAt || a.createdAt || 0).getTime()
  );

  return {
    submissions,
    totalRuns: runs.length,
    failedRuns,
  };
};
