
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  RefreshCw,
  Eye,
  ClipboardCheck,
  AlertCircle,
  FileText,
} from "lucide-react";

import {
  getAllAllocationSubmissions,
} from "../../../services/scientificDirector/allocationSubmissionService";

import styles from "./AllocationSubmissions.module.css";

const statusOptions = [
  "ALL",
  "PENDING",
  "APPROVED",
  "RETURNED",
  "REJECTED",
];

const getStatusClass = (status) => {
  const normalized = (status || "PENDING").toLowerCase();

  return styles[normalized] || styles.defaultStatus;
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

const AllocationSubmission = () => {
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [failedRuns, setFailedRuns] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  // ========================================
  // FETCH SUBMISSIONS
  // ========================================

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllAllocationSubmissions();

      setSubmissions(result.submissions || []);
      setFailedRuns(result.failedRuns || []);
    } catch (err) {
      setError(
        err.message || "Unable to load allocation submissions."
      );
      setSubmissions([]);
      setFailedRuns([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  // ========================================
  // FILTER SUBMISSIONS
  // ========================================

  const filteredSubmissions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return submissions.filter((submission) => {
      const matchesStatus =
        status === "ALL" || submission.status === status;

      const matchesSearch =
        !searchValue ||
        submission.submissionNumber
          ?.toString()
          .toLowerCase()
          .includes(searchValue) ||
        submission.allocationRun?.runNumber
          ?.toString()
          .toLowerCase()
          .includes(searchValue) ||
        submission.submittedBy?.name
          ?.toLowerCase()
          .includes(searchValue) ||
        submission.comment?.toLowerCase().includes(searchValue);

      return matchesStatus && matchesSearch;
    });
  }, [submissions, search, status]);

  // ========================================
  // SUMMARY
  // ========================================

  const summary = useMemo(() => ({
    total: submissions.length,
    pending: submissions.filter(
      (item) => item.status === "PENDING"
    ).length,
    approved: submissions.filter(
      (item) => item.status === "APPROVED"
    ).length,
    returned: submissions.filter(
      (item) => item.status === "RETURNED"
    ).length,
    rejected: submissions.filter(
      (item) => item.status === "REJECTED"
    ).length,
  }), [submissions]);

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

          <h1>Submission Management</h1>

          <p>
            Review allocation results submitted by coordinators.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={fetchSubmissions}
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
          <span>Total Submissions</span>
          <strong>{loading ? "—" : summary.total}</strong>
        </div>

        <div className={styles.summaryItem}>
          <span>Pending Review</span>
          <strong>{loading ? "—" : summary.pending}</strong>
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

      {failedRuns.length > 0 && (
        <div className={styles.warningMessage}>
          <AlertCircle size={18} />

          <div>
            <strong>Some allocation runs could not be loaded.</strong>
            <p>
              {failedRuns.length} run(s) failed. The submission list
              may be incomplete.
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
            placeholder="Search submission, run number, coordinator..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by submission status"
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option === "ALL"
                ? "All statuses"
                : option.replace("_", " ")}
            </option>
          ))}
        </select>
      </section>

      {/* ERROR */}

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>

          <button type="button" onClick={fetchSubmissions}>
            Retry
          </button>
        </div>
      )}

      {/* TABLE */}

      <section className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Allocation Submissions</h2>
            <p>
              {loading
                ? "Loading submissions..."
                : `${filteredSubmissions.length} submission(s) found`}
            </p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Submission</th>
                <th>Allocation Run</th>
                <th>Submitted By</th>
                <th>Submitted Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                !error &&
                filteredSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <strong>
                        #{submission.submissionNumber ?? "—"}
                      </strong>
                    </td>

                    <td>
                      <span className={styles.runNumber}>
                        Run #{submission.allocationRun?.runNumber ?? "—"}
                      </span>
                    </td>

                    <td>
                      {submission.submittedBy?.name ||
                        submission.submittedBy?.email ||
                        "—"}
                    </td>

                    <td>{formatDate(submission.createdAt)}</td>

                    <td>
                      <span
                        className={`${styles.status} ${getStatusClass(
                          submission.status
                        )}`}
                      >
                        {submission.status || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() =>
                          navigate(
                            `/scientific-director/allocation-submissions/${submission.id}`
                          )
                        }
                      >
                        <Eye size={15} />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}

              {!loading &&
                !error &&
                filteredSubmissions.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className={styles.emptyState}>
                        {submissions.length === 0 ? (
                          <>
                            <ClipboardCheck size={28} />
                            <strong>No submissions available</strong>
                            <span>
                              Coordinator submissions will appear here.
                            </span>
                          </>
                        ) : (
                          <>
                            <FileText size={28} />
                            <strong>No matching submissions</strong>
                            <span>
                              Try changing your search or status filter.
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )}

              {loading && (
                <tr>
                  <td colSpan="6">
                    <div className={styles.loadingState}>
                      Loading allocation submissions...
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

export default AllocationSubmission;
