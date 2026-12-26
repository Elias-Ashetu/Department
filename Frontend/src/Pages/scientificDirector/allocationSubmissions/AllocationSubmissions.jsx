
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
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "RETURNED",
  "REJECTED",
];

const normalizeStatus = (status) =>
  String(status || "UNKNOWN").toUpperCase();

const getStatusClass = (status) => {
  const normalized = normalizeStatus(status).toLowerCase();
  return styles[normalized] || styles.defaultStatus;
};

const getSubmitterName = (submission) => {
  const submitter = submission?.submitter || {};

  return (
    submitter.name ||
    submitter.username ||
    "—"
  );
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const fetchSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllAllocationSubmissions();

      // The service should return { submissions, pagination }.
      const records = Array.isArray(result?.submissions)
        ? result.submissions
        : Array.isArray(result?.data)
          ? result.data
          : [];

      setSubmissions(records);
    } catch (err) {
      setError(
        err.message || "Unable to load allocation submissions."
      );
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const filteredSubmissions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return submissions.filter((submission) => {
      const submissionStatus = normalizeStatus(submission.status);

      const matchesStatus =
        status === "ALL" || submissionStatus === status;

      const searchableValues = [
        submission.submissionNumber,
        submission.allocationRun?.runNumber,
        submission.submitter?.name,
        submission.submitter?.username,
        submission.comment,
      ];

      const matchesSearch =
        !searchValue ||
        searchableValues.some((value) =>
          String(value ?? "").toLowerCase().includes(searchValue)
        );

      return matchesStatus && matchesSearch;
    });
  }, [submissions, search, status]);

  const summary = useMemo(() => {
    const count = (value) =>
      submissions.filter(
        (item) => normalizeStatus(item.status) === value
      ).length;

    return {
      total: submissions.length,
      pending: count("SUBMITTED") + count("UNDER_REVIEW"),
      approved: count("APPROVED"),
      returned: count("RETURNED"),
      rejected: count("REJECTED"),
    };
  }, [submissions]);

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
                : option.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>

          <button type="button" onClick={fetchSubmissions}>
            Retry
          </button>
        </div>
      )}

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

                    <td>{getSubmitterName(submission)}</td>

                    <td>
                      {formatDate(
                        submission.submittedAt || submission.createdAt
                      )}
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${getStatusClass(
                          submission.status
                        )}`}
                      >
                        {normalizeStatus(submission.status).replaceAll(
                          "_",
                          " "
                        )}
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
