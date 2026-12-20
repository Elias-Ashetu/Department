
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  AlertCircle,
  Loader2,
  ClipboardList,
} from "lucide-react";

import { getAllocationRuns } from "../../../services/coordinator/allocationRunService";

import CreateAllocationRun from "../components/allocation/allocationCreation/allocationCreation";
import AllocationStatistics from "../components/allocation/allocationRuns/allocationStatistics/AllocationStatistics";
import AllocationRunFilters from "../components/allocation/allocationRuns/allocationRunFilters/AllocationRunFilters";
import AllocationRunTable from "../components/allocation/allocationRuns/allocationRunTable/AllocationRunTable";

import styles from "./AllocationRuns.module.css";

function AllocationRuns() {
  const navigate = useNavigate();

  const [allocationRuns, setAllocationRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchAllocationRuns = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getAllocationRuns();
      setAllocationRuns(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load allocation runs.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllocationRuns();
  }, [fetchAllocationRuns]);

  const filteredRuns = useMemo(() => {
    return allocationRuns.filter((run) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        String(run.runNumber ?? "").toLowerCase().includes(searchValue) ||
        (run.selectionPeriod?.name ?? "").toLowerCase().includes(searchValue) ||
        (run.creator?.name ?? "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || run.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allocationRuns, search, statusFilter]);

  return (
    <main className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Allocation Management</h1>
          <p>Manage and monitor department allocation runs.</p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => fetchAllocationRuns(true)}
          disabled={loading || refreshing}
        >
          {refreshing ? (
            <Loader2 size={17} className={styles.spinner} />
          ) : (
            <RefreshCw size={17} />
          )}
          Refresh
        </button>
      </div>

      <CreateAllocationRun
        onCreated={() => fetchAllocationRuns(true)}
      />

      <AllocationStatistics allocationRuns={allocationRuns} />

      <section className={styles.runsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Allocation Runs</h2>
            <p>View and manage created allocation runs.</p>
          </div>

          <span className={styles.runCount}>
            {filteredRuns.length} Runs
          </span>
        </div>

        <AllocationRunFilters
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        {error && (
          <div className={styles.errorMessage}>
            <AlertCircle size={18} />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchAllocationRuns()}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className={styles.loadingState}>
            <Loader2 size={25} className={styles.spinner} />
            <p>Loading allocation runs...</p>
          </div>
        ) : !error && filteredRuns.length === 0 ? (
          <div className={styles.emptyState}>
            <ClipboardList size={35} />
            <h3>No allocation runs found</h3>
            <p>
              {allocationRuns.length === 0
                ? "Create an allocation run to get started."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          !error && (
            <AllocationRunTable
              allocationRuns={filteredRuns}
              onView={(runId) =>
                navigate(`/coordinator/allocation-runs/${runId}`)
              }
            />
          )
        )}
      </section>
    </main>
  );
}

export default AllocationRuns;
