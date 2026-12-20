
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  AlertCircle,
  Play,
  Eye,
} from "lucide-react";

import {
  getAllocationRunById,
  executeAllocationRun,
} from "../../../services/coordinator/allocationRunService";

import AllocationRunInformation from "../components/allocation/allocationRunDetails/allocationRunInfo/AllocationRunInfo";
import AllocationRunTimeline from "../components/allocation/allocationRunDetails/allocationRunTimeline/AllocationRunTimeline";

import styles from "./AllocationRunDetails.module.css";

function AllocationRunDetails() {
  const { runId } = useParams();
  const navigate = useNavigate();

  const [allocationRun, setAllocationRun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState("");

  const fetchAllocationRun = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await getAllocationRunById(runId);
        setAllocationRun(data);
      } catch (err) {
        setError(
          err.message || "Failed to load allocation run details."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [runId]
  );

  useEffect(() => {
    if (!runId) {
      setError("Allocation run ID is missing.");
      setLoading(false);
      return;
    }

    fetchAllocationRun();
  }, [runId, fetchAllocationRun]);

  const handleBack = () => {
    navigate("/coordinator/allocation-runs");
  };

  const handleViewResults = () => {
    navigate(`/coordinator/allocation-runs/${runId}/results`);
  };

  const handleExecute = async () => {
    if (
      !runId ||
      allocationRun?.status !== "PENDING" ||
      executing
    ) {
      return;
    }

    try {
      setExecuting(true);
      setError("");

      await executeAllocationRun(runId);

      navigate(`/coordinator/allocation-runs/${runId}/results`);
    } catch (err) {
      setError(
        err.message || "Failed to execute allocation run."
      );

      await fetchAllocationRun(true);
    } finally {
      setExecuting(false);
    }
  };

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingState}>
          <Loader2 size={28} className={styles.spinner} />
          <p>Loading allocation run details...</p>
        </div>
      </main>
    );
  }

  if (error && !allocationRun) {
    return (
      <main className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back to Allocation Runs
        </button>

        <div className={styles.errorState}>
          <AlertCircle size={30} />
          <h2>Unable to Load Allocation Run</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={() => fetchAllocationRun()}
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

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
            Back to Allocation Runs
          </button>

          <h1>Allocation Run Details</h1>
          <p>
            View allocation run information and execution progress.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => fetchAllocationRun(true)}
            disabled={refreshing || executing}
          >
            {refreshing ? (
              <Loader2
                size={17}
                className={styles.spinner}
              />
            ) : (
              <RefreshCw size={17} />
            )}
            Refresh
          </button>

          {allocationRun?.status === "PENDING" && (
            <button
              type="button"
              className={styles.executeButton}
              onClick={handleExecute}
              disabled={executing || refreshing}
            >
              {executing ? (
                <Loader2
                  size={17}
                  className={styles.spinner}
                />
              ) : (
                <Play size={17} />
              )}

              {executing
                ? "Executing..."
                : "Execute Allocation"}
            </button>
          )}

          {allocationRun?.status === "COMPLETED" && (
            <button
              type="button"
              className={styles.executeButton}
              onClick={handleViewResults}
            >
              <Eye size={17} />
              View Results
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className={styles.content}>
        <AllocationRunInformation
          allocationRun={allocationRun}
        />

        <AllocationRunTimeline
          allocationRun={allocationRun}
        />
      </div>
    </main>
  );
}

export default AllocationRunDetails;
