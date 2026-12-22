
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
    : date.toLocaleString();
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

const unwrapSubmission = (response) => {
  const result = response?.data ?? response;

  if (!result || typeof result !== "object") {
    return null;
  }

  return result.submission ?? result;
};

const unwrapSelectionPeriod = (response) => {
  const result = response?.data ?? response;

  if (!result || typeof result !== "object") {
    return null;
  }

  return result.selectionPeriod ?? result;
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

  // ========================================
  // FETCH SUBMISSION DETAILS
  // ========================================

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
            "The submission details could not be extracted from the API response."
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

  // ========================================
  // FETCH SELECTION PERIOD
  // ========================================

  const selectionPeriodId =
    submission?.allocationRun?.selectionPeriodId;

  useEffect(() => {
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

        setSelectionPeriod(period);
      } catch (err) {
        console.error(
          "Selection period loading error:",
          err
        );

        setSelectionPeriod(null);
      } finally {
        setLoadingSelectionPeriod(false);
      }
    };

    fetchSelectionPeriod();
  }, [selectionPeriodId]);

  // ========================================
  // DERIVED DATA
  // ========================================

  const snapshot = useMemo(
    () =>
      Array.isArray(submission?.submittedResultsSnapshot)
        ? submission.submittedResultsSnapshot
        : [],
    [submission]
  );

  const reviews = useMemo(
    () =>
      Array.isArray(submission?.reviews)
        ? submission.reviews
        : [],
    [submission]
  );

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

  // ========================================
  // OPEN REVIEW CONFIRMATION
  // ========================================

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

  // ========================================
  // CONFIRM REVIEW DECISION
  // ========================================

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

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className={styles.state}>
        <RefreshCw size={22} className={styles.spinner} />
        <span>Loading submission details...</span>
      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (!submission) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate(
              "/scientific-director/allocation-submissions"
            )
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

  // ========================================
  // SUBMISSION DATA
  // ========================================

  const allocationRun = submission.allocationRun || {};
  const submitter = submission.submitter || {};
  const finalVersion = submission.finalAllocationVersion;

  const status = normalizeStatus(submission.status);

  const selectionPeriodName =
    selectionPeriod?.name ||
    selectionPeriod?.periodName ||
    selectionPeriod?.title ||
    "Name unavailable";

  const canReview = [
    "SUBMITTED",
    "UNDER_REVIEW",
  ].includes(status);

  return (
    <div className={styles.page}>
      {/* HEADER */}

      <div className={styles.header}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={() =>
              navigate(
                "/scientific-director/allocation-submissions"
              )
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

      {/* FEEDBACK */}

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

      {/* SUBMISSION INFORMATION */}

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

          <InfoItem
            label="Selection Period"
            value={
              loadingSelectionPeriod
                ? "Loading selection period..."
                : selectionPeriodName
            }
          />

          <InfoItem
            label="Review Status"
            value={getDisplayStatus(status)}
          />

          <InfoItem
            label="Allocation Run Status"
            value={allocationRun.status || "—"}
          />
        </div>

        {/* SUBMITTER */}

        <div className={styles.submitter}>
          <div className={styles.submitterHeading}>
            <strong>Submitted By</strong>
          </div>

          <div className={styles.infoGrid}>
            <InfoItem
              label="Name"
              value={submitter.name || "Name not available"}
            />

            <InfoItem
              label="Email"
              value={submitter.email || "Email not available"}
            />

            <InfoItem
              label="Role"
              value={submitter.role || "—"}
            />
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

      {/* SUBMITTED RESULTS SNAPSHOT */}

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
                    key={`${item.studentId || "student"}-${index}`}
                  >
                    <td>{index + 1}</td>

                    <td>
                      <strong>
                        {item.universityStudentId || "—"}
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
                      {item.preferenceRank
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
                        {item.status || "UNKNOWN"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* REVIEW HISTORY */}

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
              Review decisions will appear here after the Scientific Director
              reviews this submission.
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

                  <p>
                    Reviewer ID: {review.reviewerId || "—"}
                  </p>

                  <p>
                    {review.comments?.trim() ||
                      "No review comment provided."}
                  </p>

                  <span className={styles.reviewDate}>
                    <CalendarDays size={14} />
                    {formatDate(review.createdAt)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* FINAL ALLOCATION VERSION */}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <CheckCircle2 size={19} />
          <h2>Final Allocation Version</h2>
        </div>

        {finalVersion ? (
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
        ) : (
          <div className={styles.empty}>
            <Clock size={22} />
            <span>
              No final allocation version is associated with this submission yet.
            </span>
          </div>
        )}
      </section>

      {/* REVIEW DECISION */}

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

      {/* CONFIRMATION MODAL */}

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
