
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  ClipboardCheck,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
  AlertCircle,
  FileText,
  CalendarDays,
  Layers,
} from "lucide-react";

import {
  getAllocationSubmissionById,
  reviewAllocationSubmission,
} from "../../../services/scientificDirector/allocationSubmissionService";

import {
  getSelectionPeriodById,
} from "../../../services/scientificDirector/selectionPeriodService";

import styles from "./AllocationSubmissionDetails.module.css";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const normalizeStatus = (status) =>
  String(status || "UNKNOWN").toUpperCase();

const getDisplayStatus = (status) => {
  switch (normalizeStatus(status)) {
    case "SUBMITTED":
      return "PENDING REVIEW";
    case "UNDER_REVIEW":
      return "UNDER REVIEW";
    default:
      return normalizeStatus(status).replaceAll("_", " ");
  }
};

const getStatusClass = (status) => {
  switch (normalizeStatus(status)) {
    case "APPROVED":
    case "ALLOCATED":
      return styles.approved;

    case "RETURNED":
    case "UNALLOCATED":
      return styles.returned;

    case "REJECTED":
      return styles.rejected;

    case "SUBMITTED":
    case "UNDER_REVIEW":
    case "PENDING":
      return styles.pending;

    default:
      return "";
  }
};

const getStatusIcon = (status) => {
  switch (normalizeStatus(status)) {
    case "APPROVED":
      return <CheckCircle2 size={15} />;

    case "RETURNED":
      return <RotateCcw size={15} />;

    case "REJECTED":
      return <XCircle size={15} />;

    case "SUBMITTED":
    case "UNDER_REVIEW":
    case "PENDING":
      return <Clock size={15} />;

    default:
      return <AlertCircle size={15} />;
  }
};

// Handles Axios responses and API envelopes such as:
// { success: true, data: { ... } }
// { success: true, data: { submission: { ... } } }
const unwrapApiData = (response) => {
  let result = response?.data ?? response;

  if (
    result &&
    typeof result === "object" &&
    result.success === true &&
    result.data !== undefined
  ) {
    result = result.data;
  }

  return result;
};

const unwrapSubmission = (response) => {
  const result = unwrapApiData(response);

  if (!result || typeof result !== "object") {
    return null;
  }

  return result.submission ?? result;
};

const unwrapSelectionPeriod = (response) => {
  const result = unwrapApiData(response);

  if (!result || typeof result !== "object") {
    return null;
  }

  return result.selectionPeriod ?? result;
};

const getReviewerName = (review) => {
  const reviewer = review?.reviewer || review?.reviewedBy || {};

  return (
    reviewer.name ||
    reviewer.username ||
    reviewer.id ||
    review?.reviewerId ||
    "—"
  );
};

function AllocationSubmissionDetails() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState(null);
  const [selectionPeriod, setSelectionPeriod] = useState(null);
  const [comments, setComments] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingSelectionPeriod, setLoadingSelectionPeriod] =
    useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const [confirmation, setConfirmation] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSubmission = useCallback(
    async (showRefresh = false) => {
      if (!submissionId) {
        setError("Submission ID is missing.");
        setLoading(false);
        return;
      }

      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response =
          await getAllocationSubmissionById(submissionId);

        const result = unwrapSubmission(response);

        if (!result?.id) {
          throw new Error(
            "Submission details could not be found in the API response."
          );
        }

        setSubmission(result);
      } catch (err) {
        console.error("Submission loading error:", err);

        setError(
          err.message || "Failed to load submission details."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [submissionId]
  );

  useEffect(() => {
    fetchSubmission();
  }, [fetchSubmission]);

  const selectionPeriodId =
    submission?.allocationRun?.selectionPeriodId;

  useEffect(() => {
    let cancelled = false;

    const fetchSelectionPeriod = async () => {
      if (!selectionPeriodId) {
        setSelectionPeriod(null);
        return;
      }

      try {
        setLoadingSelectionPeriod(true);

        const response =
          await getSelectionPeriodById(selectionPeriodId);

        const period = unwrapSelectionPeriod(response);

        if (!cancelled) {
          setSelectionPeriod(period);
        }
      } catch (err) {
        console.error("Selection period loading error:", err);

        if (!cancelled) {
          setSelectionPeriod(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingSelectionPeriod(false);
        }
      }
    };

    fetchSelectionPeriod();

    return () => {
      cancelled = true;
    };
  }, [selectionPeriodId]);

  const snapshot = useMemo(() => {
    const rows = submission?.submittedResultsSnapshot;

    return Array.isArray(rows) ? rows : [];
  }, [submission]);

  const reviews = useMemo(() => {
    const rows = submission?.reviews;

    if (!Array.isArray(rows)) return [];

    return [...rows].sort((a, b) => {
      const dateA = new Date(
        a.reviewedAt || a.createdAt || 0
      ).getTime();

      const dateB = new Date(
        b.reviewedAt || b.createdAt || 0
      ).getTime();

      return dateB - dateA;
    });
  }, [submission]);

  const snapshotSummary = useMemo(() => {
    const allocated = snapshot.filter(
      (item) => normalizeStatus(item.status) === "ALLOCATED"
    ).length;

    return {
      total: snapshot.length,
      allocated,
      unallocated: snapshot.length - allocated,
    };
  }, [snapshot]);

  const handleReview = (decision) => {
    if (
      ["RETURNED", "REJECTED"].includes(decision) &&
      !comments.trim()
    ) {
      setError(
        "Review comments are required when returning or rejecting a submission."
      );
      return;
    }

    setError("");
    setSuccess("");

    const messages = {
      APPROVED:
        "You are about to approve this allocation submission. This confirms that the submitted allocation results have been reviewed and accepted.",

      RETURNED:
        "You are about to return this allocation submission to the Coordinator for correction.",

      REJECTED:
        "You are about to reject this allocation submission. This decision will be recorded in the review history.",
    };

    setConfirmation({
      decision,
      title: `Confirm ${decision.toLowerCase()} decision`,
      message: messages[decision],
    });
  };

  const confirmReview = async () => {
    if (!confirmation || reviewing) return;

    const decision = confirmation.decision;

    try {
      setReviewing(true);
      setConfirmation(null);
      setError("");
      setSuccess("");

      await reviewAllocationSubmission(submissionId, {
        decision,
        comments: comments.trim(),
      });

      setSuccess(
        `Allocation submission ${decision.toLowerCase()} successfully.`
      );

      setComments("");

      await fetchSubmission(true);
    } catch (err) {
      setError(
        err.message || "Unable to process the submission review."
      );
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.state}>
        <RefreshCw size={22} className={styles.spinner} />
        <span>Loading submission details...</span>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/scientific-director/allocation-submissions")
          }
        >
          <ArrowLeft size={17} />
          Back to Submissions
        </button>

        <div className={styles.message}>
          <AlertCircle size={22} />
          <p>{error || "Submission not found."}</p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => fetchSubmission()}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  const allocationRun = submission.allocationRun || {};
  const submitter = submission.submitter || {};
  const finalVersion = submission.finalAllocationVersion;

  const status = normalizeStatus(submission.status);

  const selectionPeriodName =
    selectionPeriod?.name ||
    selectionPeriod?.periodName ||
    selectionPeriod?.title;

  const canReview = [
    "SUBMITTED",
    "UNDER_REVIEW",
  ].includes(status);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={() =>
              navigate("/scientific-director/allocation-submissions")
            }
          >
            <ArrowLeft size={17} />
            Back to Submissions
          </button>

          <p>
            Review the submitted allocation snapshot and its review history.
          </p>
        </div>

        <div className={styles.headerActions}>
          <span
            className={`${styles.status} ${getStatusClass(status)}`}
          >
            {getStatusIcon(status)}
            {getDisplayStatus(status)}
          </span>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => fetchSubmission(true)}
            disabled={refreshing || reviewing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spinner : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <FileText size={19} />
          <h2>Submission Information</h2>
        </div>

        <div className={styles.infoGrid}>
          <InfoItem
            label="Submission Number"
            value={`Submission #${submission.submissionNumber ?? "—"}`}
          />

          <InfoItem
            label="Allocation Run"
            value={
              allocationRun.runNumber
                ? `Run ${allocationRun.runNumber}`
                : allocationRun.id || "—"
            }
          />

          <InfoItem
            label="Submitted Date"
            value={formatDate(
              submission.submittedAt || submission.createdAt
            )}
          />

          {selectionPeriodId && (
            <InfoItem
              label="Selection Period"
              value={
                loadingSelectionPeriod
                  ? "Loading..."
                  : selectionPeriodName || "—"
              }
            />
          )}

          <InfoItem
            label="Review Status"
            value={getDisplayStatus(status)}
          />

          <InfoItem
            label="Allocation Run Status"
            value={allocationRun.status || "—"}
          />
        </div>

        <div className={styles.submitter}>
          <div className={styles.submitterHeading}>
            <strong>Submitted By</strong>
          </div>

          <div className={styles.infoGrid}>
            <InfoItem
              label="Name"
              value={
                submitter.name ||
                submitter.username ||
                "—"
              }
            />

            {submitter.username && submitter.name && (
              <InfoItem
                label="Username"
                value={submitter.username}
              />
            )}
          </div>
        </div>

        <div className={styles.submissionComment}>
          <strong>Submission Comment</strong>
          <p>
            {submission.comment?.trim() ||
              "No comment was provided with this submission."}
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <Layers size={19} />
          <h2>Submitted Results Snapshot</h2>

          <span className={styles.count}>
            {snapshotSummary.total} results
          </span>
        </div>

        <p className={styles.description}>
          These are the allocation results saved when this submission was created.
        </p>

        <div className={styles.summaryGrid}>
          <div className={styles.summaryItem}>
            <span>Total Results</span>
            <strong>{snapshotSummary.total}</strong>
          </div>

          <div className={styles.summaryItem}>
            <span>Allocated</span>
            <strong className={styles.allocatedValue}>
              {snapshotSummary.allocated}
            </strong>
          </div>

          <div className={styles.summaryItem}>
            <span>Unallocated</span>
            <strong className={styles.unallocatedValue}>
              {snapshotSummary.unallocated}
            </strong>
          </div>
        </div>

        {snapshot.length === 0 ? (
          <div className={styles.empty}>
            <FileText size={23} />
            <strong>No snapshot results available</strong>
            <span>
              This submission does not contain saved result rows.
            </span>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student ID</th>
                  <th>Department</th>
                  <th>Preference</th>
                  <th>Total Score</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {snapshot.map((item, index) => (
                  <tr
                    key={`${item.universityStudentId || item.studentId || "student"}-${index}`}
                  >
                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {item.universityStudentId ||
                          item.studentId ||
                          "—"}
                      </strong>
                    </td>

                    <td>
                      <strong>
                        {item.departmentName || "Unallocated"}
                      </strong>

                      {item.departmentCode && (
                        <span className={styles.secondaryText}>
                          {item.departmentCode}
                        </span>
                      )}
                    </td>

                    <td>
                      {item.preferenceRank != null
                        ? `Preference ${item.preferenceRank}`
                        : "—"}
                    </td>

                    <td>{item.totalScore ?? "—"}</td>

                    <td>
                      <span
                        className={`${styles.status} ${getStatusClass(
                          item.status
                        )}`}
                      >
                        {getDisplayStatus(item.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <ClipboardCheck size={19} />
          <h2>Review History</h2>

          <span className={styles.count}>
            {reviews.length} reviews
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className={styles.empty}>
            <Clock size={23} />
            <strong>No review decisions yet</strong>
            <span>
              Review decisions will appear here after the submission is reviewed.
            </span>
          </div>
        ) : (
          <div className={styles.reviewList}>
            {reviews.map((review, index) => {
              const decision = normalizeStatus(review.decision);

              return (
                <div
                  className={styles.reviewItem}
                  key={review.id || index}
                >
                  <div className={styles.reviewTop}>
                    <strong>{getDisplayStatus(decision)}</strong>

                    <span
                      className={`${styles.status} ${getStatusClass(decision)}`}
                    >
                      {getStatusIcon(decision)}
                      {getDisplayStatus(decision)}
                    </span>
                  </div>

                  <p>Reviewer: {getReviewerName(review)}</p>

                  <p>
                    {review.comments?.trim() ||
                      "No review comment provided."}
                  </p>

                  <span className={styles.reviewDate}>
                    <CalendarDays size={14} />
                    {formatDate(review.reviewedAt || review.createdAt)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {finalVersion && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <CheckCircle2 size={19} />
            <h2>Final Allocation Version</h2>
          </div>

          <div className={styles.infoGrid}>
            <InfoItem
              label="Version ID"
              value={finalVersion.id}
              id
            />

            <InfoItem
              label="Version Number"
              value={`Version ${finalVersion.versionNumber ?? "—"}`}
            />

            <InfoItem
              label="Version Status"
              value={finalVersion.status || "—"}
            />
          </div>
        </section>
      )}

      {canReview && (
        <section className={styles.reviewSection}>
          <div className={styles.sectionHeader}>
            <ClipboardCheck size={19} />
            <h2>Make a Review Decision</h2>
          </div>

          <label htmlFor="review-comments">
            Review Comments

            <span className={styles.optional}>
              Optional for approval; required for return or rejection.
            </span>
          </label>

          <textarea
            id="review-comments"
            value={comments}
            onChange={(event) => setComments(event.target.value)}
            placeholder="Write your review comments..."
            rows={4}
            disabled={reviewing}
          />

          <div className={styles.reviewActions}>
            <button
              type="button"
              className={styles.returnButton}
              onClick={() => handleReview("RETURNED")}
              disabled={reviewing}
            >
              <RotateCcw size={17} />
              Return
            </button>

            <button
              type="button"
              className={styles.rejectButton}
              onClick={() => handleReview("REJECTED")}
              disabled={reviewing}
            >
              <XCircle size={17} />
              Reject
            </button>

            <button
              type="button"
              className={styles.approveButton}
              onClick={() => handleReview("APPROVED")}
              disabled={reviewing}
            >
              <CheckCircle2 size={17} />
              Approve
            </button>
          </div>

          {reviewing && (
            <p className={styles.processing}>
              Submitting review...
            </p>
          )}
        </section>
      )}

      {confirmation && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !reviewing
            ) {
              setConfirmation(null);
            }
          }}
        >
          <div
            className={styles.confirmModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
          >
            <div className={styles.confirmIcon}>
              <AlertCircle size={25} />
            </div>

            <h2 id="confirmation-title">
              {confirmation.title}
            </h2>

            <p>{confirmation.message}</p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setConfirmation(null)}
                disabled={reviewing}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`${styles.confirmButton} ${
                  styles[confirmation.decision.toLowerCase()]
                }`}
                onClick={confirmReview}
                disabled={reviewing}
              >
                {reviewing ? "Processing..." : "Confirm Decision"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ label, value, id = false }) {
  return (
    <div className={styles.infoItem}>
      <span>{label}</span>
      <strong className={id ? styles.idValue : ""}>
        {value || "—"}
      </strong>
    </div>
  );
}

export default AllocationSubmissionDetails;
