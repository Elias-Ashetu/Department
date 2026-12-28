
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import { getAllocationResultsByRunId } from "../../../services/coordinator/allocationRunService";
import styles from "./AllocationExecutionResults.module.css";

const PAGE_LIMIT = 20;

const AllocationExecutionResults = () => {
  const { runId } = useParams();
  const navigate = useNavigate();

  const [resultsData, setResultsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const fetchResults = useCallback(async (currentPage = page) => {
    try {
      setError("");
      setLoading(!resultsData);
      setRefreshing(!!resultsData);

      const response = await getAllocationResultsByRunId(runId, {
        page: currentPage,
        limit: PAGE_LIMIT,
      });

      const payload =
        response?.data?.data ??
        response?.data ??
        response;

      if (payload?.success === false) {
        throw new Error(
          payload.message || "Failed to retrieve allocation results."
        );
      }

      const allocationData = payload?.allocationRun
        ? payload
        : payload?.data;

      if (!allocationData?.allocationRun) {
        throw new Error("Invalid allocation results response.");
      }

      setResultsData(allocationData);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to load allocation results."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [runId, page, resultsData]);

  useEffect(() => {
    fetchResults(page);
  }, [runId, page]);

  const handleRefresh = () => {
    fetchResults(page);
  };

  const handlePageChange = (newPage) => {
    if (
      newPage < 1 ||
      newPage > (resultsData?.pagination?.totalPages || 1)
    ) {
      return;
    }

    setPage(newPage);
  };

  const allocationRun = resultsData?.allocationRun;
  const summary = resultsData?.summary;
  const pagination = resultsData?.pagination;
  const results = resultsData?.results || [];

  if (loading && !resultsData) {
    return (
      <div className={styles.loadingState}>
        <RefreshCw className={styles.spin} size={28} />
        <p>Loading allocation results...</p>
      </div>
    );
  }

  if (error && !resultsData) {
    return (
      <div className={styles.errorState}>
        <AlertCircle size={28} />
        <h3>Unable to load results</h3>
        <p>{error}</p>
        <button
          type="button"
          onClick={() => fetchResults(page)}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate(`/coordinator/allocation-runs/${runId}`)
          }
        >
          <ArrowLeft size={18} />
          Back to Allocation Run
        </button>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.refreshButton}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spin : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className={styles.adjustButton}
            onClick={() =>
              navigate(
                `/coordinator/allocation-runs/${runId}/adjustments`
              )
            }
          >
            <SlidersHorizontal size={17} />
            Adjust Allocations
          </button>
        </div>
      </header>

      {/* ERROR NOTIFICATION */}
      {error && (
        <div className={styles.inlineError}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* COMPLETION BANNER */}
      <section className={styles.completedBanner}>
        <div className={styles.completedIcon}>
          <CheckCircle size={24} />
        </div>

        <div className={styles.completedContent}>
          <h2>Allocation Completed Successfully</h2>
          <p>
            Run #{allocationRun?.runNumber} · {allocationRun?.status}
          </p>
        </div>
      </section>

      {/* RUN INFORMATION */}
      <section className={styles.runInformation}>
        <div className={styles.informationItem}>
          <span>Run Number</span>
          <strong>#{allocationRun?.runNumber}</strong>
        </div>

        <div className={styles.informationItem}>
          <span>Run ID</span>
          <strong>{allocationRun?.id}</strong>
        </div>

        <div className={styles.informationItem}>
          <span>Completed At</span>
          <strong>
            {allocationRun?.completedAt
              ? new Date(allocationRun.completedAt).toLocaleString()
              : "N/A"}
          </strong>
        </div>

        <div className={styles.informationItem}>
          <span>Algorithm Version</span>
          <strong>
            {allocationRun?.algorithmVersion || "N/A"}
          </strong>
        </div>
      </section>

      {/* SUMMARY */}
      <section className={styles.summarySection}>
        <div className={styles.sectionHeading}>
          <div>
            <h3>Allocation Summary</h3>
            <p>Overview of the allocation execution results.</p>
          </div>
        </div>

        <div className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <span>Total Students</span>
            <strong>{summary?.totalResults ?? 0}</strong>
          </div>

          <div className={`${styles.summaryCard} ${styles.allocated}`}>
            <span>Allocated Students</span>
            <strong>{summary?.allocatedStudents ?? 0}</strong>
          </div>

          <div className={`${styles.summaryCard} ${styles.unallocated}`}>
            <span>Unallocated Students</span>
            <strong>{summary?.unallocatedStudents ?? 0}</strong>
          </div>

          <div className={styles.summaryCard}>
            <span>Allocation Rate</span>
            <strong>{summary?.allocationRate ?? 0}%</strong>
          </div>
        </div>
      </section>

      {/* RESULTS TABLE */}
      <section className={styles.resultsSection}>
        <div className={styles.resultsHeading}>
          <div>
            <h3>Allocation Results</h3>
            <p>
              Showing {results.length} of{" "}
              {pagination?.totalResults ?? 0} students
            </p>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.resultsTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>Student ID</th>
                <th>Department</th>
                <th>Preference Rank</th>
                <th>Total Score</th>
                <th>Allocation Method</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {results.length > 0 ? (
                results.map((item, index) => (
                  <tr key={item.id}>
                    <td>
                      {(page - 1) * PAGE_LIMIT + index + 1}
                    </td>

                    <td className={styles.studentId}>
                      {item.student?.universityStudentId ||
                        item.studentId ||
                        "N/A"}
                    </td>

                    <td>
                      <div className={styles.departmentCell}>
                        <strong>
                          {item.department?.name || "N/A"}
                        </strong>
                        <small>
                          {item.department?.code || ""}
                        </small>
                      </div>
                    </td>

                    <td>{item.preferenceRank ?? "N/A"}</td>

                    <td className={styles.scoreCell}>
                      {item.totalScore ?? "N/A"}
                    </td>

                    <td>
                      {item.allocationMethod || "N/A"}
                    </td>

                    <td>
                      <span
                        className={`${styles.allocationStatus} ${
                          item.status?.toLowerCase() === "allocated"
                            ? styles.statusAllocated
                            : styles.statusUnallocated
                        }`}
                      >
                        {item.status || "N/A"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={styles.emptyResults}>
                    No allocation results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {pagination?.totalPages > 1 && (
          <div className={styles.pagination}>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div className={styles.paginationActions}>
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= pagination.totalPages}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default AllocationExecutionResults;
