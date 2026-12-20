
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import {
  createAllocationRun,
  getSelectionPeriods,
} from "../../../../../services/coordinator/allocationRunService";

import styles from "./allocationCreation.module.css";

function CreateAllocationRun({ onCreated }) {
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSelectionPeriods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      console.log("Selection Periods API Data:", data);

      if (!Array.isArray(data)) {
        throw new Error("Invalid selection periods response.");
      }

      setSelectionPeriods(data);
    } catch (err) {
      console.error("Selection Period Error:", err);

      setSelectionPeriods([]);
      setError(err.message || "Failed to load selection periods.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSelectionPeriods();
  }, [fetchSelectionPeriods]);

  const selectedPeriod = selectionPeriods.find(
    (period) => period.id === selectedPeriodId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedPeriodId) {
      setError("Please select a selection period.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      await createAllocationRun(selectedPeriodId);

      setSuccess("Allocation run created successfully.");
      setSelectedPeriodId("");

      await fetchSelectionPeriods();

      if (onCreated) {
        await onCreated();
      }
    } catch (err) {
      console.error("Create Allocation Run Error:", err);
      setError(err.message || "Failed to create allocation run.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <Plus size={20} />
        </div>

        <div>
          <h2>Create Allocation Run</h2>
          <p>
            Select a selection period to create a new allocation run.
          </p>
        </div>
      </div>

      {error && (
        <div className={`${styles.message} ${styles.error}`}>
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchSelectionPeriods}
            disabled={loading || creating}
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {success && (
        <div className={`${styles.message} ${styles.success}`}>
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="selectionPeriod">
            Selection Period <span>*</span>
          </label>

          {loading ? (
            <div className={styles.loading}>
              <Loader2 size={18} className={styles.spinner} />
              Loading selection periods...
            </div>
          ) : (
            <select
              id="selectionPeriod"
              value={selectedPeriodId}
              onChange={(e) => {
                setSelectedPeriodId(e.target.value);
                setError("");
                setSuccess("");
              }}
              disabled={creating || selectionPeriods.length === 0}
              required
            >
              <option value="">Select a selection period</option>

              {selectionPeriods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.name} ({period.type} - {period.status})
                </option>
              ))}
            </select>
          )}

          {!loading && selectionPeriods.length === 0 && !error && (
            <p className={styles.helperText}>
              No selection periods are available.
            </p>
          )}
        </div>

        {selectedPeriod && (
          <div className={styles.periodDetails}>
            <h3>
              <CalendarDays size={17} />
              Selected Period Information
            </h3>

            <div className={styles.detailGrid}>
              <div>
                <span>Name</span>
                <strong>{selectedPeriod.name}</strong>
              </div>

              <div>
                <span>Type</span>
                <strong>{selectedPeriod.type}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedPeriod.status}</strong>
              </div>

              <div>
                <span>Maximum Preferences</span>
                <strong>
                  {selectedPeriod.maxPreferences ?? "—"}
                </strong>
              </div>
            </div>
          </div>
        )}

        <div className={styles.actions}>
          <button
            type="submit"
            disabled={
              creating ||
              loading ||
              !selectedPeriodId
            }
          >
            {creating ? (
              <>
                <Loader2 size={17} className={styles.spinner} />
                Creating...
              </>
            ) : (
              <>
                <Plus size={17} />
                Create Allocation Run
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreateAllocationRun;
