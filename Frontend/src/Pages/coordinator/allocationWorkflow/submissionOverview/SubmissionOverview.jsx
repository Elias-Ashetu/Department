import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileCheck2,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowByPeriod,
  getAllocationWorkflowPendingActions,
} from "../../../../services/coordinator/allocationWorkflowService";

import styles from "./SubmissionOverview.module.css";

const getDisplayValue = (value, fallback = "—") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.label ||
      value.title ||
      value.code ||
      value.status ||
      fallback
    );
  }

  return String(value);
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizeSubmission = (item, fallbackPeriod = null) => {
  if (!item) return null;

  // Some workflow action records may wrap the submission object.
  const submission = item.submission || item;

  return {
    ...submission,
    status: submission.status || item.status || "UNKNOWN",
    selectionPeriod:
      submission.selectionPeriod ||
      item.selectionPeriod ||
      fallbackPeriod,
    selectionPeriodId:
      submission.selectionPeriodId ||
      item.selectionPeriodId ||
      fallbackPeriod?.id,
  };
};

const getStatus = (submission) =>
  String(submission?.status || "UNKNOWN").toUpperCase();

const getStatusLabel = (status) => {
  const labels = {
    PENDING: "Pending Review",
    SUBMITTED: "Pending Review",
    PENDING_REVIEW: "Pending Review",
    APPROVED: "Approved",
    RETURNED: "Returned",
    REJECTED: "Rejected",
  };

  return labels[status] || status.replaceAll("_", " ");
};

const getSubmissionNumber = (submission) =>
  submission?.submissionNumber ??
  submission?.number ??
  submission?.id?.slice(-8) ??
  "—";

const SubmissionOverview = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [periods, setPeriods] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || "ALL"
  );
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadSubmissions = useCallback(async () => {
    try {
      setError("");

      const [overview, pendingActions] = await Promise.all([
        getAllocationWorkflowOverview(),
        getAllocationWorkflowPendingActions(),
      ]);

      const availablePeriods = Array.isArray(overview?.periods)
        ? overview.periods
        : [];

      const actions = pendingActions?.actions || {};

      const pendingItems = Array.isArray(actions.pendingSubmissions)
        ? actions.pendingSubmissions
        : [];

      const returnedItems = Array.isArray(actions.returnedSubmissions)
        ? actions.returnedSubmissions
        : [];

      // Load the latest submission for each period so approved submissions
      // are included even when they are no longer pending or returned.
      const periodResults = await Promise.allSettled(
        availablePeriods.map(async (period) => {
          const workflow = await getAllocationWorkflowByPeriod(period.id);

          return normalizeSubmission(
            workflow?.latestSubmission,
            workflow?.selectionPeriod || period
          );
        })
      );

      const latestSubmissions = periodResults
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value)
        .filter(Boolean);

      const actionSubmissions = [
        ...pendingItems.map((item) => normalizeSubmission(item)),
        ...returnedItems.map((item) => normalizeSubmission(item)),
      ].filter(Boolean);

      // Merge records by ID to avoid duplicate rows when a submission
      // appears in both the latest-submission and pending-action results.
      const submissionMap = new Map();

      [...latestSubmissions, ...actionSubmissions].forEach((submission) => {
        const key =
          submission.id ||
          `${submission.selectionPeriodId}-${submission.submissionNumber}`;

        if (key) {
          submissionMap.set(key, {
            ...submissionMap.get(key),
            ...submission,
          });
        }
      });

      const allSubmissions = Array.from(submissionMap.values()).sort(
        (a, b) => {
          const dateA = new Date(
            a.submittedAt || a.createdAt || 0
          ).getTime();

          const dateB = new Date(
            b.submittedAt || b.createdAt || 0
          ).getTime();

          return dateB - dateA;
        }
      );

      setPeriods(availablePeriods);
      setSubmissions(allSubmissions);

      const requestedPeriodId = searchParams.get("selectionPeriodId");

      if (
        requestedPeriodId &&
        availablePeriods.some((period) => period.id === requestedPeriodId)
      ) {
        setSelectedPeriodId(requestedPeriodId);
      } else if (requestedPeriodId) {
        setSelectedPeriodId("ALL");
        setSearchParams({}, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Failed to load allocation submissions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);

    const nextParams = new URLSearchParams(searchParams);

    if (periodId === "ALL") {
      nextParams.delete("selectionPeriodId");
    } else {
      nextParams.set("selectionPeriodId", periodId);
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadSubmissions();
  };

  const filteredSubmissions = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return submissions.filter((submission) => {
      const periodId =
        submission.selectionPeriodId || submission.selectionPeriod?.id;

      const matchesPeriod =
        selectedPeriodId === "ALL" || periodId === selectedPeriodId;

      const status = getStatus(submission);

      const matchesStatus =
        statusFilter === "ALL" || status === statusFilter;

      const searchableText = [
        getSubmissionNumber(submission),
        submission.selectionPeriod?.name,
        submission.status,
        submission.comment,
        submission.reviewComment,
        submission.allocationRun?.runNumber,
      ]
        .map((value) => getDisplayValue(value, ""))
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesPeriod && matchesStatus && matchesSearch;
    });
  }, [submissions, selectedPeriodId, statusFilter, searchTerm]);

  const counts = useMemo(() => {
    const periodSubmissions = submissions.filter((submission) => {
      const periodId =
        submission.selectionPeriodId || submission.selectionPeriod?.id;

      return selectedPeriodId === "ALL" || periodId === selectedPeriodId;
    });

    return {
      total: periodSubmissions.length,
      pending: periodSubmissions.filter((item) =>
        ["PENDING", "SUBMITTED", "PENDING_REVIEW"].includes(getStatus(item))
      ).length,
      approved: periodSubmissions.filter(
        (item) => getStatus(item) === "APPROVED"
      ).length,
      returned: periodSubmissions.filter(
        (item) => getStatus(item) === "RETURNED"
      ).length,
    };
  }, [submissions, selectedPeriodId]);

  const selectedPeriod = periods.find(
    (period) => period.id === selectedPeriodId
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link
            to={`/coordinator/allocation-workflow${
              selectedPeriodId !== "ALL"
                ? `?selectionPeriodId=${encodeURIComponent(selectedPeriodId)}`
                : ""
            }`}
            className={styles.backLink}
          >
            <ArrowLeft size={16} />
            Back to Allocation Workflow
          </Link>

          <div className={styles.titleRow}>
            <div className={styles.titleIcon}>
              <FileCheck2 size={23} />
            </div>

            <div>
              <h1>Allocation Submission Overview</h1>
              <p>
                Monitor allocation submissions and their review status across
                selection periods.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={loadSubmissions}>
            Retry
          </button>
        </div>
      )}

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <FileCheck2 size={19} />
          </div>
          <div>
            <span>Total Submissions</span>
            <strong>{counts.total}</strong>
            <small>For the selected period filter</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.pendingIcon}`}>
            <Clock3 size={19} />
          </div>
          <div>
            <span>Pending Review</span>
            <strong>{counts.pending}</strong>
            <small>Awaiting review decision</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.approvedIcon}`}>
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span>Approved</span>
            <strong>{counts.approved}</strong>
            <small>Approved by the reviewer</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.returnedIcon}`}>
            <RotateCcw size={19} />
          </div>
          <div>
            <span>Returned</span>
            <strong>{counts.returned}</strong>
            <small>Requires coordinator attention</small>
          </div>
        </div>
      </div>

      <section className={styles.contentSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Submission Records</h2>
            <p>
              {selectedPeriod
                ? `Submissions for ${getDisplayValue(selectedPeriod.name)}`
                : "Submissions from all selection periods"}
            </p>
          </div>

          <span className={styles.resultCount}>
            {filteredSubmissions.length}{" "}
            {filteredSubmissions.length === 1 ? "result" : "results"}
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterField}>
            <label htmlFor="submissionPeriod">Selection Period</label>
            <select
              id="submissionPeriod"
              value={selectedPeriodId}
              onChange={handlePeriodChange}
            >
              <option value="ALL">All Selection Periods</option>
              {periods.map((period) => (
                <option key={period.id} value={period.id}>
                  {getDisplayValue(period.name, "Unnamed Period")}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="submissionStatus">Submission Status</label>
            <select
              id="submissionStatus"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="RETURNED">Returned</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className={`${styles.filterField} ${styles.searchField}`}>
            <label htmlFor="submissionSearch">Search</label>
            <div className={styles.searchInput}>
              <Search size={17} />
              <input
                id="submissionSearch"
                type="text"
                placeholder="Search submission or selection period..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className={styles.stateContainer}>
            <RefreshCw size={24} className={styles.spinning} />
            <p>Loading allocation submissions...</p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <FileCheck2 size={25} />
            </div>
            <h3>No Submissions Found</h3>
            <p>
              No allocation submissions match the selected filters.
            </p>

            {(searchTerm ||
              statusFilter !== "ALL" ||
              selectedPeriodId !== "ALL") && (
              <button
                type="button"
                className={styles.clearButton}
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                  setSelectedPeriodId("ALL");
                  setSearchParams({}, { replace: true });
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Submission</th>
                  <th>Selection Period</th>
                  <th>Allocation Run</th>
                  <th>Submitted Date</th>
                  <th>Status</th>
                  <th className={styles.actionHeading}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubmissions.map((submission, index) => {
                  const status = getStatus(submission);

                  return (
                    <tr
                      key={
                        submission.id ||
                        `${submission.selectionPeriodId}-${index}`
                      }
                    >
                      <td>
                        <strong className={styles.submissionNumber}>
                          Submission #{getSubmissionNumber(submission)}
                        </strong>
                      </td>

                      <td>
                        <span className={styles.periodName}>
                          {getDisplayValue(
                            submission.selectionPeriod?.name,
                            "Unknown Period"
                          )}
                        </span>
                      </td>

                      <td>
                        {submission.allocationRun?.runNumber
                          ? `Run #${submission.allocationRun.runNumber}`
                          : submission.allocationRunId
                            ? "Allocation run linked"
                            : "—"}
                      </td>

                      <td className={styles.dateCell}>
                        {formatDate(
                          submission.submittedAt || submission.createdAt
                        )}
                      </td>

                      <td>
                        <span
                          className={`${styles.statusBadge} ${
                            styles[status.toLowerCase()] || styles.unknown
                          }`}
                        >
                          {getStatusLabel(status)}
                        </span>
                      </td>

                      <td>
                        {submission.id ? (
                          <Link
                            to={`/coordinator/allocation-submissions/${submission.id}`}
                            className={styles.viewLink}
                          >
                            View Details
                            <ChevronRight size={15} />
                          </Link>
                        ) : (
                          <span className={styles.unavailable}>
                            Unavailable
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className={styles.infoNote}>
        <AlertCircle size={17} />
        <p>
          This overview displays the latest submission for each selection
          period, together with submissions currently listed as pending or
          returned by the workflow API. Use View Details to inspect an
          individual submission.
        </p>
      </div>
    </div>
  );
};

export default SubmissionOverview;