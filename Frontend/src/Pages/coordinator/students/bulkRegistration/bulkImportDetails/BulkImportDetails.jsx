
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getStudentImportBatch,
  getStudentImportRows,
  setStudentImportDecision,
  processStudentImport,
} from "../../../../../services/coordinator/bulkRegistrationService";

import BulkImportSummary from "../../../components/bulkRegistration/bulkImportSummary/BulkImportSummary";
import BulkStudentPreview from "../../../components/bulkRegistration/bulkStudentPreview/BulkStudentPreview";
import BulkConflictReview from "../../../components/bulkRegistration/bulkConflictReview/BulkConflictReview";
import BulkRegActions from "../../../components/bulkRegistration/bulkRegActions/BulkRegActions";

import styles from "./BulkImportDetails.module.css";

export default function BulkImportDetails() {
  const { batchId } = useParams();
  const navigate = useNavigate();

  const [batch, setBatch] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [savingRowId, setSavingRowId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resultStatistics, setResultStatistics] = useState(null);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [batchData, rowData] = await Promise.all([
        getStudentImportBatch(batchId),
        getStudentImportRows(batchId),
      ]);

      setBatch(batchData);
      setRows(rowData);

      // Use final batch statistics if the backend provides them.
      if (batchData.statistics) {
        setResultStatistics(batchData.statistics);
      }
    } catch (err) {
      setError(err.message || "Failed to load import details.");
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleDecision = async (rowId, decision) => {
    if (!batch?.id || batch.status !== "READY") return;

    setSavingRowId(rowId);
    setError("");
    setSuccess("");

    try {
      await setStudentImportDecision(batch.id, rowId, decision);

      const updatedRows = await getStudentImportRows(batch.id);
      setRows(updatedRows);

      setSuccess(
        decision === "UPDATE"
          ? "Update decision saved."
          : "Skip decision saved."
      );
    } catch (err) {
      setError(err.message || "Failed to save conflict decision.");
    } finally {
      setSavingRowId(null);
    }
  };

  
const handleProcess = async () => {
  if (!batch?.id || batch.status !== "READY") {
    setError("Only READY imports can be processed.");
    return;
  }

  const unresolved = rows.filter(
    (row) => row.requiresDecision && !row.decision
  );

  if (unresolved.length > 0) {
    setError("Please resolve all existing student conflicts first.");
    return;
  }

  setProcessing(true);
  setError("");
  setSuccess("");

  try {
    const result = await processStudentImport(batch.id);

    setResultStatistics(result.statistics || null);

    if (result.batch) {
      setBatch(result.batch);
    }

    await loadDetails();

    setSuccess("Student registration import processed successfully.");
  } catch (err) {
    setError(err.message || "Failed to process student registration.");
  } finally {
    setProcessing(false);
  }
};


  // Prefer processing statistics; otherwise use statistics
  // supplied by the batch details endpoint.
  const displayedStatistics =
    resultStatistics || batch?.statistics || null;

  return (
    <div className={styles.detailsPage}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.pageEyebrow}>STUDENT MANAGEMENT</span>
          <h1>Import Details</h1>
          <p>Review and manage your student registration import.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/coordinator/students/bulk-register")}
        >
          Back to imports
        </button>
      </header>

      {error && (
        <div className={styles.errorAlert} role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className={styles.successAlert} role="status">
          {success}
        </div>
      )}

      {loading ? (
        <p className={styles.loadingMessage}>
          Loading import details...
        </p>
      ) : batch ? (
        <>
          <BulkImportSummary batch={batch} />

          {displayedStatistics && (
            <section className={styles.resultSection}>
              <h2>Final processing results</h2>

              <div className={styles.resultGrid}>
                <div>
                  <span>Total rows</span>
                  <strong>
                    {displayedStatistics.totalRows ?? 0}
                  </strong>
                </div>

                <div>
                  <span>Successful</span>
                  <strong>
                    {displayedStatistics.successfulRows ?? 0}
                  </strong>
                </div>

                <div>
                  <span>Failed</span>
                  <strong>
                    {displayedStatistics.failedRows ?? 0}
                  </strong>
                </div>

                <div>
                  <span>Skipped</span>
                  <strong>
                    {displayedStatistics.skippedRows ?? 0}
                  </strong>
                </div>
              </div>
            </section>
          )}

          <BulkConflictReview
            rows={rows}
            onDecision={handleDecision}
            savingRowId={savingRowId}
            disabled={processing || batch.status !== "READY"}
          />

          <BulkStudentPreview rows={rows} />

          <BulkRegActions
            rows={rows}
            batch={batch}
            onProcess={handleProcess}
            processing={processing}
          />
        </>
      ) : (
        <p className={styles.loadingMessage}>
          Import not found.
        </p>
      )}
    </div>
  );
}
