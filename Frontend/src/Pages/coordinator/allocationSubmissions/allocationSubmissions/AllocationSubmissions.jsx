
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Eye,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CheckCircle2,
  RotateCcw,
  XCircle,
  AlertCircle,
  Send,
  FileText,
} from "lucide-react";

import {
  getAllAllocationSubmissions,
  getAllocationRuns,
  submitAllocationRun,
} from "../../../../services/coordinator/allocationRunService";

import styles from "./AllocationSubmissions.module.css";

const statusOptions = [
  "ALL",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "RETURNED",
  "REJECTED",
];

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
      return <CheckCircle2 size={14} />;
    case "RETURNED":
      return <RotateCcw size={14} />;
    case "REJECTED":
      return <XCircle size={14} />;
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return <Clock size={14} />;
    default:
      return <AlertCircle size={14} />;
  }
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
};

function AllocationSubmissions() {
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [allocationRuns, setAllocationRuns] = useState([]);
  const [failedRuns, setFailedRuns] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [comments, setComments] = useState({});
  const [submittingRunId, setSubmittingRunId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchSubmissions = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [historyResult, runsResult] = await Promise.all([
        getAllAllocationSubmissions(),
        getAllocationRuns(),
      ]);

      setSubmissions(historyResult.submissions || []);
      setFailedRuns(historyResult.failedRuns || []);
      setAllocationRuns(Array.isArray(runsResult) ? runsResult : []);
    } catch (err) {
      setError(err.message || "Failed to load allocation submissions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const submittedRunIds = useMemo(
    () =>
      new Set(
        submissions
          .map((submission) => submission.allocationRunId)
          .filter(Boolean)
      ),
    [submissions]
  );

  const readyToSubmitRuns = useMemo(
    () =>
      allocationRuns.filter(
        (run) =>
          run.status === "COMPLETED" &&
          !submittedRunIds.has(run.id)
      ),
    [allocationRuns, submittedRunIds]
  );

  const filteredSubmissions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return submissions.filter((submission) => {
      const status = submission.status || "";
      const runNumber = String(
        submission.allocationRun?.runNumber ?? ""
      );

      const matchesStatus =
        statusFilter === "ALL" || status === statusFilter;

      const matchesSearch =
        !normalizedSearch ||
        runNumber.toLowerCase().includes(normalizedSearch) ||
        String(submission.submissionNumber || "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(submission.submittedBy || "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(submission.comment || "")
          .toLowerCase()
          .includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [submissions, search, statusFilter]);

  const statistics = useMemo(
    () => ({
      total: submissions.length,
      submitted: submissions.filter(
        (item) =>
          item.status === "SUBMITTED" ||
          item.status === "UNDER_REVIEW"
      ).length,
      approved: submissions.filter(
        (item) => item.status === "APPROVED"
      ).length,
      returned: submissions.filter(
        (item) => item.status === "RETURNED"
      ).length,
    }),
    [submissions]
  );

  const handleCommentChange = (runId, value) => {
    setComments((previous) => ({
      ...previous,
      [runId]: value,
    }));
  };

  const handleSubmit = async (runId) => {
    if (submittingRunId) return;

    try {
      setSubmittingRunId(runId);
      setError("");
      setSuccessMessage("");

      await submitAllocationRun(
        runId,
        comments[runId]?.trim() || ""
      );

      setComments((previous) => ({
        ...previous,
        [runId]: "",
      }));

      setSuccessMessage("Allocation run submitted successfully.");

      await fetchSubmissions(true);
    } catch (err) {
      setError(err.message || "Failed to submit allocation run.");
    } finally {
      setSubmittingRunId(null);
    }
  };

  const openSubmission = (submissionId) => {
    navigate(`/coordinator/allocation-submissions/${submissionId}`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>ALLOCATION MANAGEMENT</span>
          <h1>Allocation Submissions</h1>
          <p>
            Submit completed allocation runs and track their review
            progress.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => fetchSubmissions(true)}
          disabled={refreshing || loading}
        >
          <RefreshCw
            size={17}
            className={refreshing ? styles.spinning : ""}
          />
          <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {error && (
        <div className={styles.alertError}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className={styles.alertSuccess}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {!loading && failedRuns.length > 0 && (
        <div className={styles.alertWarning}>
          <AlertCircle size={18} />
          <span>
            Submission history could not be loaded for{" "}
            {failedRuns.length} allocation run(s). Refresh the page or
            check your access permissions.
          </span>
        </div>
      )}

      <div className={styles.statistics}>
        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <ClipboardCheck size={19} />
          </div>
          <div>
            <span>Total Submissions</span>
            <strong>{loading ? "—" : statistics.total}</strong>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={`${styles.statIcon} ${styles.pendingIcon}`}>
            <Clock size={19} />
          </div>
          <div>
            <span>Pending Review</span>
            <strong>{loading ? "—" : statistics.submitted}</strong>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={`${styles.statIcon} ${styles.approvedIcon}`}>
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span>Approved</span>
            <strong>{loading ? "—" : statistics.approved}</strong>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={`${styles.statIcon} ${styles.returnedIcon}`}>
            <RotateCcw size={19} />
          </div>
          <div>
            <span>Returned</span>
            <strong>{loading ? "—" : statistics.returned}</strong>
          </div>
        </div>
      </div>

      {/* Completed runs ready for submission */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Ready for Submission</h2>
            <p>
              Completed allocation runs that have not yet been submitted.
            </p>
          </div>

          <span className={styles.countBadge}>
            {loading ? "—" : readyToSubmitRuns.length}
          </span>
        </div>

        {loading ? (
          <div className={styles.sectionMessage}>
            Loading completed allocation runs...
          </div>
        ) : readyToSubmitRuns.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText size={25} />
            <strong>No completed runs awaiting submission</strong>
            <span>
              Completed allocation runs that have not been submitted
              will appear here.
            </span>
          </div>
        ) : (
          <div className={styles.readyList}>
            {readyToSubmitRuns.map((run) => (
              <div className={styles.readyItem} key={run.id}>
                <div className={styles.readyInfo}>
                  <div className={styles.runIcon}>
                    <ClipboardList size={19} />
                  </div>

                  <div>
                    <strong>Allocation Run #{run.runNumber}</strong>
                    <span>
                      Completed {formatDate(run.completedAt)}
                    </span>
                  </div>
                </div>

                <div className={styles.submitForm}>
                  <textarea
                    value={comments[run.id] || ""}
                    onChange={(event) =>
                      handleCommentChange(run.id, event.target.value)
                    }
                    placeholder="Add a submission comment (optional)"
                    rows={2}
                    maxLength={1000}
                    disabled={Boolean(submittingRunId)}
                  />

                  <button
                    type="button"
                    className={styles.submitButton}
                    onClick={() => handleSubmit(run.id)}
                    disabled={Boolean(submittingRunId)}
                  >
                    <Send size={16} />
                    {submittingRunId === run.id
                      ? "Submitting..."
                      : "Submit for Review"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Submission history */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Submission History</h2>
            <p>Track previously submitted allocation runs and decisions.</p>
          </div>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search submissions..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter submissions by status"
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status === "ALL"
                  ? "All Statuses"
                  : status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className={styles.sectionMessage}>
            Loading submission history...
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className={styles.emptyState}>
            <ClipboardCheck size={25} />
            <strong>No submissions found</strong>
            <span>
              {submissions.length === 0
                ? "There are no allocation submissions yet."
                : "Try changing your search or status filter."}
            </span>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Submission</th>
                  <th>Allocation Run</th>
                  <th>Submitted By</th>
                  <th>Submission Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <strong>
                        #{submission.submissionNumber}
                      </strong>
                    </td>

                    <td>
                      <span className={styles.runNumber}>
                        Run #{submission.allocationRun?.runNumber ?? "—"}
                      </span>
                    </td>

                    <td>{submission.submittedBy || "—"}</td>

                    <td>{formatDate(submission.createdAt)}</td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(
                          submission.status
                        )}`}
                      >
                        {getStatusIcon(submission.status)}
                        {submission.status?.replaceAll("_", " ") || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => openSubmission(submission.id)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AllocationSubmissions;
