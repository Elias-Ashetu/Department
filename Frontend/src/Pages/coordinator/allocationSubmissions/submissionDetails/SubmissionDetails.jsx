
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
  UserRound,
  CalendarDays,
  Layers,
} from "lucide-react";

import {
  getAllocationSubmissionById,
} from "../../../../services/coordinator/allocationRunService";

import styles from "./SubmissionDetails.module.css";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
};

const getStatusClass = (status) => {
  switch (status) {
    case "APPROVED":
      return styles.statusApproved;
    case "RETURNED":
      return styles.statusReturned;
    case "REJECTED":
      return styles.statusRejected;
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return styles.statusPending;
    default:
      return styles.statusDefault;
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case "APPROVED":
      return <CheckCircle2 size={15} />;
    case "RETURNED":
      return <RotateCcw size={15} />;
    case "REJECTED":
      return <XCircle size={15} />;
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return <Clock size={15} />;
    default:
      return <AlertCircle size={15} />;
  }
};

function SubmissionDetails() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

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

        const data = await getAllocationSubmissionById(submissionId);

        setSubmission(data);
      } catch (err) {
        setError(
          err.message || "Failed to load allocation submission details."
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

  const snapshot = Array.isArray(submission?.submittedResultsSnapshot)
    ? submission.submittedResultsSnapshot
    : [];

  const reviews = Array.isArray(submission?.reviews)
    ? submission.reviews
    : [];

  const snapshotSummary = useMemo(
    () => ({
      total: snapshot.length,
      allocated: snapshot.filter(
        (item) => item.status === "ALLOCATED"
      ).length,
      unallocated: snapshot.filter(
        (item) => item.status !== "ALLOCATED"
      ).length,
    }),
    [snapshot]
  );

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>
          <RefreshCw size={22} className={styles.spinning} />
          <span>Loading submission details...</span>
        </div>
      </div>
    );
  }

  if (error && !submission) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/coordinator/allocation-submissions")}
        >
          <ArrowLeft size={17} />
          Back to Submissions
        </button>

        <div className={styles.errorState}>
          <AlertCircle size={25} />
          <strong>Unable to load submission</strong>
          <p>{error}</p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => fetchSubmission()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!submission) return null;

  const allocationRun = submission.allocationRun || {};
  const finalVersion = submission.finalAllocationVersion;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/coordinator/allocation-submissions")}
        >
          <ArrowLeft size={17} />
          Back to Submissions
        </button>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => fetchSubmission(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className={styles.alertError}>
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>ALLOCATION SUBMISSION</span>
          <h1>Submission #{submission.submissionNumber}</h1>
          <p>
            Review the submitted allocation snapshot and its review history.
          </p>
        </div>

        <span
          className={`${styles.statusBadge} ${getStatusClass(
            submission.status
          )}`}
        >
          {getStatusIcon(submission.status)}
          {submission.status?.replaceAll("_", " ") || "UNKNOWN"}
        </span>
      </div>

      {/* Submission information */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <FileText size={19} />
          <h2>Submission Information</h2>
        </div>

        <div className={styles.informationGrid}>
          <div className={styles.infoItem}>
            <span>Submission Number</span>
            <strong>#{submission.submissionNumber ?? "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Allocation Run</span>
            <strong>Run #{allocationRun.runNumber ?? "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Submitted By</span>
            <strong>{submission.submittedBy || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Submitted Date</span>
            <strong>{formatDate(submission.createdAt)}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Allocation Run Status</span>
            <strong>{allocationRun.status || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Submission ID</span>
            <strong className={styles.idValue}>
              {submission.id || "—"}
            </strong>
          </div>
        </div>

        <div className={styles.commentBlock}>
          <span>Submission Comment</span>
          <p>
            {submission.comment?.trim() ||
              "No comment was provided with this submission."}
          </p>
        </div>
      </section>

      {/* Snapshot summary */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <Layers size={19} />
          <h2>Submitted Results Snapshot</h2>
        </div>

        <p className={styles.sectionDescription}>
          These are the allocation results saved when this submission was
          created.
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
          <div className={styles.emptyState}>
            <FileText size={23} />
            <strong>No snapshot results available</strong>
            <span>
              The submission does not contain any saved result rows.
            </span>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Department</th>
                  <th>Preference</th>
                  <th>Total Score</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {snapshot.map((item, index) => (
                  <tr key={`${item.studentId || "student"}-${index}`}>
                    <td>
                      <strong>
                        {item.universityStudentId || "—"}
                      </strong>
                    </td>

                    <td>
                      <div className={styles.departmentCell}>
                        <strong>{item.departmentName || "—"}</strong>
                        <span>{item.departmentCode || ""}</span>
                      </div>
                    </td>

                    <td>
                      {item.preferenceRank
                        ? `Preference ${item.preferenceRank}`
                        : "—"}
                    </td>

                    <td>{item.totalScore ?? "—"}</td>

                    <td>
                      {item.allocationMethod
                        ?.replaceAll("_", " ") || "—"}
                    </td>

                    <td>
                      <span
                        className={`${styles.resultStatus} ${
                          item.status === "ALLOCATED"
                            ? styles.resultAllocated
                            : styles.resultUnallocated
                        }`}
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

      {/* Review history */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <ClipboardCheck size={19} />
          <h2>Review History</h2>
        </div>

        {reviews.length === 0 ? (
          <div className={styles.emptyState}>
            <Clock size={23} />
            <strong>No review decisions yet</strong>
            <span>
              Review decisions will appear here after the Scientific
              Director reviews this submission.
            </span>
          </div>
        ) : (
          <div className={styles.reviewList}>
            {reviews.map((review) => (
              <div className={styles.reviewItem} key={review.id}>
                <div className={styles.reviewIcon}>
                  <UserRound size={18} />
                </div>

                <div className={styles.reviewContent}>
                  <div className={styles.reviewTop}>
                    <strong>
                      {review.decision?.replaceAll("_", " ") ||
                        "Review"}
                    </strong>

                    <span
                      className={`${styles.statusBadge} ${getStatusClass(
                        review.decision
                      )}`}
                    >
                      {getStatusIcon(review.decision)}
                      {review.decision || "UNKNOWN"}
                    </span>
                  </div>

                  <span className={styles.reviewer}>
                    Reviewer ID: {review.reviewerId || "—"}
                  </span>

                  <p>
                    {review.comments?.trim() ||
                      "No review comment provided."}
                  </p>

                  <span className={styles.reviewDate}>
                    <CalendarDays size={14} />
                    {formatDate(review.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Final allocation version */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <CheckCircle2 size={19} />
          <h2>Final Allocation Version</h2>
        </div>

        {finalVersion ? (
          <div className={styles.finalVersion}>
            <div>
              <span>Version Number</span>
              <strong>Version {finalVersion.versionNumber ?? "—"}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{finalVersion.status || "—"}</strong>
            </div>
          </div>
        ) : (
          <div className={styles.finalVersionEmpty}>
            <Clock size={18} />
            <span>
              No final allocation version is associated with this
              submission yet.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}

export default SubmissionDetails;
