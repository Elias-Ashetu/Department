
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  RefreshCw,
  Eye,
  ClipboardList,
  CheckCircle2,
  RotateCcw,
  XCircle,
  AlertCircle,
  Clock,
} from "lucide-react";

import {
  getAllAllocationSubmissions,
  getAllocationSubmissionById,
} from "../../../services/scientificDirector/allocationSubmissionService";

import styles from "./AllocationReviewHistory.module.css";

const decisionOptions = [
  "ALL",
  "APPROVED",
  "RETURNED",
  "REJECTED",
];

const normalizeDecision = (decision) =>
  String(decision || "UNKNOWN").toUpperCase();

const getDecisionClass = (decision) => {
  switch (normalizeDecision(decision)) {
    case "APPROVED":
      return styles.approved;
    case "RETURNED":
      return styles.returned;
    case "REJECTED":
      return styles.rejected;
    default:
      return styles.defaultStatus;
  }
};

const getDecisionIcon = (decision) => {
  switch (normalizeDecision(decision)) {
    case "APPROVED":
      return <CheckCircle2 size={14} />;
    case "RETURNED":
      return <RotateCcw size={14} />;
    case "REJECTED":
      return <XCircle size={14} />;
    default:
      return <Clock size={14} />;
  }
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const unwrapData = (response) => {
  let result = response?.data ?? response;

  if (result?.data !== undefined) {
    result = result.data;
  }

  return result;
};

const AllocationReviewHistory = () => {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failedSubmissions, setFailedSubmissions] = useState([]);

  const [search, setSearch] = useState("");
  const [decision, setDecision] = useState("ALL");

  // ========================================
  // FETCH REVIEW HISTORY
  // ========================================

  const fetchReviewHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setFailedSubmissions([]);

      const submissionResult = await getAllAllocationSubmissions();
      const submissions = submissionResult?.submissions || [];

      const detailResults = await Promise.allSettled(
        submissions.map(async (submission) => {
          const response = await getAllocationSubmissionById(
            submission.id
          );

          const detail = unwrapData(response);
          const submissionDetail =
            detail?.submission ?? detail;

          const submissionReviews = Array.isArray(
            submissionDetail?.reviews
          )
            ? submissionDetail.reviews
            : [];

          return submissionReviews.map((review) => ({
            ...review,
            submissionId: submissionDetail.id || submission.id,
            submissionNumber:
              submissionDetail.submissionNumber ??
              submission.submissionNumber,
            allocationRun:
              submissionDetail.allocationRun ??
              submission.allocationRun,
          }));
        })
      );

      const collectedReviews = [];
      const failed = [...(submissionResult?.failedRuns || [])];

      detailResults.forEach((result, index) => {
        if (result.status === "fulfilled") {
          collectedReviews.push(...result.value);
        } else {
          failed.push({
            id: submissions[index]?.id,
            submissionNumber:
              submissions[index]?.submissionNumber,
            message: result.reason?.message,
          });
        }
      });

      collectedReviews.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );

      setReviews(collectedReviews);
      setFailedSubmissions(failed);
    } catch (err) {
      setError(
        err.message || "Unable to load allocation review history."
      );
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviewHistory();
  }, [fetchReviewHistory]);

  // ========================================
  // FILTER REVIEW HISTORY
  // ========================================

  const filteredReviews = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return reviews.filter((review) => {
      const reviewDecision = normalizeDecision(review.decision);

      const matchesDecision =
        decision === "ALL" || reviewDecision === decision;

      const matchesSearch =
        !searchValue ||
        String(review.submissionNumber ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        String(review.allocationRun?.runNumber ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        String(review.reviewerId ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        String(review.comments ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        reviewDecision.toLowerCase().includes(searchValue);

      return matchesDecision && matchesSearch;
    });
  }, [reviews, search, decision]);

  // ========================================
  // SUMMARY
  // ========================================

  const summary = useMemo(
    () => ({
      total: reviews.length,
      approved: reviews.filter(
        (review) =>
          normalizeDecision(review.decision) === "APPROVED"
      ).length,
      returned: reviews.filter(
        (review) =>
          normalizeDecision(review.decision) === "RETURNED"
      ).length,
      rejected: reviews.filter(
        (review) =>
          normalizeDecision(review.decision) === "REJECTED"
      ).length,
    }),
    [reviews]
  );

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>
            ALLOCATION MANAGEMENT
          </span>

          <h1>Review History</h1>

          <p>
            View previous decisions made on coordinator allocation
            submissions.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={fetchReviewHistory}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? styles.spinning : ""}
          />
          Refresh
        </button>
      </header>

      {/* SUMMARY */}

      <section className={styles.summaryGrid}>
        <div className={styles.summaryItem}>
          <span>Total Reviews</span>
          <strong>{loading ? "—" : summary.total}</strong>
        </div>

        <div className={styles.summaryItem}>
          <span>Approved</span>
          <strong>{loading ? "—" : summary.approved}</strong>
        </div>

        <div className={styles.summaryItem}>
          <span>Returned</span>
          <strong>{loading ? "—" : summary.returned}</strong>
        </div>

        <div className={styles.summaryItem}>
          <span>Rejected</span>
          <strong>{loading ? "—" : summary.rejected}</strong>
        </div>
      </section>

      {/* PARTIAL LOAD WARNING */}

      {failedSubmissions.length > 0 && (
        <div className={styles.warningMessage}>
          <AlertCircle size={18} />

          <div>
            <strong>Some review records could not be loaded.</strong>
            <p>
              {failedSubmissions.length} submission(s) failed to load.
              The review history may be incomplete.
            </p>
          </div>
        </div>
      )}

      {/* FILTERS */}

      <section className={styles.filterSection}>
        <div className={styles.searchBox}>
          <Search size={17} />

          <input
            type="text"
            placeholder="Search submission, run, reviewer, comments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={decision}
          onChange={(event) => setDecision(event.target.value)}
          aria-label="Filter by review decision"
        >
          {decisionOptions.map((option) => (
            <option key={option} value={option}>
              {option === "ALL"
                ? "All decisions"
                : option}
            </option>
          ))}
        </select>
      </section>

      {/* ERROR */}

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>

          <button type="button" onClick={fetchReviewHistory}>
            Retry
          </button>
        </div>
      )}

      {/* REVIEW HISTORY TABLE */}

      <section className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Allocation Review Records</h2>
            <p>
              {loading
                ? "Loading review history..."
                : `${filteredReviews.length} review record(s) found`}
            </p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Submission</th>
                <th>Allocation Run</th>
                <th>Reviewer ID</th>
                <th>Decision</th>
                <th>Comments</th>
                <th>Review Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                !error &&
                filteredReviews.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <strong>
                        #{review.submissionNumber ?? "—"}
                      </strong>
                    </td>

                    <td>
                      <span className={styles.runNumber}>
                        Run #{review.allocationRun?.runNumber ?? "—"}
                      </span>
                    </td>

                    <td>
                      <span className={styles.reviewerId}>
                        {review.reviewerId || "—"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${getDecisionClass(
                          review.decision
                        )}`}
                      >
                        {getDecisionIcon(review.decision)}
                        {normalizeDecision(review.decision).replaceAll(
                          "_",
                          " "
                        )}
                      </span>
                    </td>

                    <td>
                      <span
                        className={styles.comment}
                        title={review.comments || ""}
                      >
                        {review.comments || "No comments"}
                      </span>
                    </td>

                    <td>{formatDate(review.createdAt)}</td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() =>
                          navigate(
                            `/scientific-director/allocation-submissions/${review.submissionId}`
                          )
                        }
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

              {!loading &&
                !error &&
                filteredReviews.length === 0 && (
                  <tr>
                    <td colSpan="7">
                      <div className={styles.emptyState}>
                        {reviews.length === 0 ? (
                          <>
                            <ClipboardList size={28} />
                            <strong>No review history available</strong>
                            <span>
                              Decisions made on allocation submissions
                              will appear here.
                            </span>
                          </>
                        ) : (
                          <>
                            <Search size={28} />
                            <strong>No matching review records</strong>
                            <span>
                              Try changing your search or decision filter.
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )}

              {loading && (
                <tr>
                  <td colSpan="7">
                    <div className={styles.loadingState}>
                      Loading allocation review history...
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};

export default AllocationReviewHistory;
