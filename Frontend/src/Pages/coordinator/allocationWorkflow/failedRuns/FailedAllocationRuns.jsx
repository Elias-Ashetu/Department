
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  Clock3,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowPendingActions,
} from "../../../../services/coordinator/allocationWorkflowService";

import styles from "./FailedAllocationRuns.module.css";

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

const getRunNumber = (run) => {
  return run?.runNumber ?? run?.run ?? "—";
};

const getPeriodName = (run) => {
  return getDisplayValue(
    run?.selectionPeriod?.name || run?.selectionPeriodName,
    "Unknown selection period"
  );
};

const FailedAllocationRuns = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [periods, setPeriods] = useState([]);
  const [failedRuns, setFailedRuns] = useState([]);

  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || "ALL"
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadFailedRuns = useCallback(async () => {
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
      const runs = Array.isArray(actions.failedRuns)
        ? actions.failedRuns
        : [];

      setPeriods(availablePeriods);
      setFailedRuns(runs);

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
      setError(err.message || "Failed to load failed allocation runs.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    loadFailedRuns();
  }, [loadFailedRuns]);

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
    loadFailedRuns();
  };

  const filteredRuns = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return failedRuns.filter((run) => {
      const runPeriodId =
        run?.selectionPeriodId || run?.selectionPeriod?.id;

      const matchesPeriod =
        selectedPeriodId === "ALL" ||
        runPeriodId === selectedPeriodId;

      const searchableText = [
        getRunNumber(run),
        getPeriodName(run),
        run?.failureReason,
        run?.errorMessage,
        run?.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesPeriod && matchesSearch;
    });
  }, [failedRuns, selectedPeriodId, searchTerm]);

  const selectedPeriod = periods.find(
    (period) => period.id === selectedPeriodId
  );

  const totalFailedRuns = failedRuns.length;

  const periodFailedCount =
    selectedPeriodId === "ALL"
      ? totalFailedRuns
      : failedRuns.filter(
          (run) =>
            (run?.selectionPeriodId || run?.selectionPeriod?.id) ===
            selectedPeriodId
        ).length;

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
              <AlertCircle size={23} />
            </div>

            <div>
              <h1>Failed Allocation Runs</h1>
              <p>
                Review allocation runs that failed during execution and
                inspect their recorded failure reasons.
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
          <CircleAlert size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={loadFailedRuns}
            aria-label="Retry loading failed runs"
          >
            Retry
          </button>
        </div>
      )}

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <AlertCircle size={19} />
          </div>
          <div>
            <span className={styles.summaryLabel}>Total Failed Runs</span>
            <strong>{totalFailedRuns}</strong>
            <small>Across all selection periods</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <CalendarDays size={19} />
          </div>
          <div>
            <span className={styles.summaryLabel}>Selected Period</span>
            <strong className={styles.periodValue}>
              {selectedPeriod
                ? getDisplayValue(selectedPeriod.name)
                : "All Periods"}
            </strong>
            <small>Current period filter</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <CircleAlert size={19} />
          </div>
          <div>
            <span className={styles.summaryLabel}>Matching Failed Runs</span>
            <strong>{periodFailedCount}</strong>
            <small>For the selected period</small>
          </div>
        </div>
      </div>

      <section className={styles.contentSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Failed Run Records</h2>
            <p>
              Search and review the failure records returned by the allocation
              workflow.
            </p>
          </div>

          <span className={styles.resultCount}>
            {filteredRuns.length}{" "}
            {filteredRuns.length === 1 ? "result" : "results"}
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.periodFilter}>
            <label htmlFor="selectionPeriod">Selection Period</label>
            <select
              id="selectionPeriod"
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

          <div className={styles.searchFilter}>
            <label htmlFor="failedRunSearch">Search Failed Runs</label>
            <div className={styles.searchInput}>
              <Search size={17} />
              <input
                id="failedRunSearch"
                type="text"
                placeholder="Search run number, period, or failure reason..."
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
            <p>Loading failed allocation runs...</p>
          </div>
        ) : filteredRuns.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <CircleAlert size={25} />
            </div>

            <h3>
              {failedRuns.length === 0
                ? "No Failed Allocation Runs"
                : "No Matching Failed Runs"}
            </h3>

            <p>
              {failedRuns.length === 0
                ? "There are currently no failed allocation runs recorded by the workflow."
                : "Try changing the selection period or search term."}
            </p>

            {(searchTerm || selectedPeriodId !== "ALL") && (
              <button
                type="button"
                className={styles.clearButton}
                onClick={() => {
                  setSearchTerm("");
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
                  <th>Run</th>
                  <th>Selection Period</th>
                  <th>Failure Reason</th>
                  <th>Failed Date</th>
                  <th>Status</th>
                  <th className={styles.actionHeading}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRuns.map((run) => (
                  <tr key={run.id}>
                    <td>
                      <strong className={styles.runNumber}>
                        Run #{getRunNumber(run)}
                      </strong>
                    </td>

                    <td>
                      <span className={styles.periodName}>
                        {getPeriodName(run)}
                      </span>
                    </td>

                    <td>
                      <div className={styles.failureReason}>
                        <CircleAlert size={15} />
                        <span>
                          {getDisplayValue(
                            run.failureReason || run.errorMessage,
                            "No failure reason provided"
                          )}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className={styles.dateCell}>
                        <Clock3 size={14} />
                        {formatDate(
                          run.failedAt || run.updatedAt || run.createdAt
                        )}
                      </div>
                    </td>

                    <td>
                      <span className={styles.failedBadge}>
                        <span />
                        FAILED
                      </span>
                    </td>

                    <td>
                      {run.id ? (
                        <Link
                          to={`/coordinator/allocation-runs/${run.id}`}
                          className={styles.viewLink}
                        >
                          View Details
                          <ChevronRight size={15} />
                        </Link>
                      ) : (
                        <span className={styles.unavailable}>Unavailable</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className={styles.infoNote}>
        <AlertCircle size={17} />
        <p>
          This page displays failed runs recorded by the workflow API. It does
          not automatically retry or modify an allocation run.
        </p>
      </div>
    </div>
  );
};

export default FailedAllocationRuns;
