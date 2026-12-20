
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

import {
  getAllocationResultsByRunId,
} from "../../../services/coordinator/allocationRunService";

import AllocationExecutionSummary 
from "../components/allocation/allocationResults/executionSummary/ExecutionSummary";

import AllocationResultsTable 
from "../components/allocation/allocationResults/allocationResultsTable/AllocationResultsTable.jsx";

import styles from "./AllocationExecutionResults.module.css";

function AllocationExecutionResults() {
  const { runId } = useParams();
  const navigate = useNavigate();

  const [resultsData, setResultsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAllocationResults = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await getAllocationResultsByRunId(runId);

        setResultsData(data);
      } catch (err) {
        setError(
          err.message || "Failed to load allocation results."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [runId]
  );

  useEffect(() => {
    if (runId) {
      fetchAllocationResults();
    } else {
      setError("Allocation run ID is missing.");
      setLoading(false);
    }
  }, [runId, fetchAllocationResults]);

  const handleBack = () => {
    navigate(`/coordinator/allocation-runs/${runId}`);
  };

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingState}>
          <Loader2 size={28} className={styles.spinner} />
          <p>Loading allocation results...</p>
        </div>
      </main>
    );
  }

  if (error && !resultsData) {
    return (
      <main className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back to Allocation Run
        </button>

        <div className={styles.errorState}>
          <AlertCircle size={30} />
          <h2>Unable to Load Allocation Results</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={() => fetchAllocationResults()}
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  const allocationRun = resultsData?.allocationRun || {};
  const summary = resultsData?.summary || {};

  const results = Array.isArray(resultsData?.results)
    ? resultsData.results
    : [];

  const isCompleted = allocationRun.status === "COMPLETED";

  return (
    <main className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBack}
          >
            <ArrowLeft size={17} />
            Back to Allocation Run
          </button>

          <h1>Allocation Execution Results</h1>

          <p>
            View allocated and unallocated students and their
            department placement details.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => fetchAllocationResults(true)}
            disabled={refreshing}
          >
            {refreshing ? (
              <Loader2 size={17} className={styles.spinner} />
            ) : (
              <RefreshCw size={17} />
            )}
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className={styles.successBanner}>
        <div className={styles.successIcon}>
          {isCompleted ? (
            <CheckCircle2 size={23} />
          ) : (
            <ClipboardList size={23} />
          )}
        </div>

        <div>
          <h2>
            {isCompleted
              ? "Allocation Completed"
              : `Allocation Run ${allocationRun.status || "Details"}`}
          </h2>

          <p>
            {allocationRun.runNumber
              ? `Allocation Run #${allocationRun.runNumber}`
              : "Allocation execution results"}

            {allocationRun.algorithmVersion
              ? ` · Algorithm Version ${allocationRun.algorithmVersion}`
              : ""}
          </p>
        </div>
      </section>

      <section className={styles.summarySection}>
        <div className={styles.sectionHeading}>
          <h2>Execution Summary</h2>
          <p>Overview of the allocation results.</p>
        </div>

        <AllocationExecutionSummary summary={summary} />
      </section>

      <section className={styles.resultsSection}>
        <div className={styles.sectionHeading}>
          <h2>Allocation Results</h2>
          <p>
            Detailed student allocation records and department
            placements.
          </p>
        </div>

        <AllocationResultsTable results={results} />
      </section>

      <div className={styles.footerActions}>
        <button type="button" onClick={handleBack}>
          View Allocation Run Details
        </button>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => navigate("/coordinator/allocation-runs")}
        >
          All Allocation Runs
        </button>
      </div>
    </main>
  );
}

export default AllocationExecutionResults;
