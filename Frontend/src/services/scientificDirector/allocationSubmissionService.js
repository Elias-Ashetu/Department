
const API_URL = import.meta.env.VITE_API_URL;

const RUNS_URL = `${API_URL}/api/allocation-runs`;
const SUBMISSIONS_URL = `${API_URL}/api/allocation-submissions`;

const getErrorMessage = (result) => {
  if (Array.isArray(result?.errors)) {
    return result.errors
      .map((error) =>
        typeof error === "string"
          ? error
          : error.message || `${error.field || "Error"}: ${error.message || ""}`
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

    if (!response.ok) {
      throw new Error(getErrorMessage(result));
    }

    return result;
  } catch (error) {
    console.error("Allocation Submission API Error:", error);
    throw error;
  }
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
  return request(
    `${SUBMISSIONS_URL}/allocation-runs/${allocationRunId}/submissions`
  );
};

/**
 * GET /api/allocation-submissions/:submissionId
 *
 * Returns:
 * {
 *   success: true,
 *   message: "...",
 *   data: { ...submission }
 * }
 */
export const getAllocationSubmissionById = (submissionId) => {
  return request(`${SUBMISSIONS_URL}/${submissionId}`);
};

/**
 * PATCH /api/allocation-submissions/:submissionId/review
 *
 * decision: APPROVED | RETURNED | REJECTED
 */
export const reviewAllocationSubmission = (
  submissionId,
  reviewData
) => {
  return request(`${SUBMISSIONS_URL}/${submissionId}/review`, {
    method: "PATCH",
    body: JSON.stringify(reviewData),
  });
};

/**
 * Aggregate submissions belonging to allocation runs.
 *
 * There is no documented global submissions endpoint.
 */
export const getAllAllocationSubmissions = async () => {
  const runsResponse = await getAllocationRuns();

  const runs = Array.isArray(runsResponse?.data)
    ? runsResponse.data
    : [];

  const results = await Promise.allSettled(
    runs.map(async (run) => {
      const response = await getSubmissionsByRunId(run.id);

      const submissions = Array.isArray(
        response?.data?.submissions
      )
        ? response.data.submissions
        : [];

      return submissions.map((submission) => ({
        ...submission,
        allocationRun:
          response.data.allocationRun || run,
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
        runId: runs[index].id,
        runNumber: runs[index].runNumber,
        error:
          result.reason?.message ||
          "Unable to load submissions.",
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
    totalRuns: runs.length,
    failedRuns,
  };
};
