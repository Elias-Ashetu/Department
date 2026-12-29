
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

function getStatistics(batch, resultStatistics) {
  const source = resultStatistics || batch?.statistics || batch || {};

  return {
    totalRows: source.totalRows ?? 0,
    successfulRows: source.successfulRows ?? 0,
    failedRows: source.failedRows ?? 0,
    skippedRows: source.skippedRows ?? 0,
  };
}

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
    if (!batchId) {
      setError("Import batch ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [batchData, rowData] = await Promise.all([
        getStudentImportBatch(batchId),
        getStudentImportRows(batchId),
      ]);

      if (!batchData?.id) {
        throw new Error("Import batch was not found.");
      }

      setBatch(batchData);
      setRows(Array.isArray(rowData) ? rowData : []);

      setResultStatistics({
        totalRows: batchData.totalRows ?? 0,
        successfulRows: batchData.successfulRows ?? 0,
        failedRows: batchData.failedRows ?? 0,
        skippedRows: batchData.skippedRows ?? 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load import details.");
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    setBatch(null);
    setRows([]);
    setResultStatistics(null);
    setSuccess("");
    loadDetails();
  }, [loadDetails]);

  const status = String(batch?.status || "").toUpperCase();
  const isReady = status === "READY";

  const handleDecision = async (rowId, decision) => {
    if (!batch?.id || !isReady) return;

    setSavingRowId(rowId);
    setError("");
    setSuccess("");

    try {
      await setStudentImportDecision(batch.id, rowId, decision);

      const updatedRows = await getStudentImportRows(batch.id);
      setRows(updatedRows);

      setSuccess(
        decision === "UPDATE"
          ? "Update decision saved successfully."
          : "Skip decision saved successfully."
      );
    } catch (err) {
      setError(err.message || "Failed to save conflict decision.");
    } finally {
      setSavingRowId(null);
    }
  };

  const handleProcess = async () => {
    if (!batch?.id || !isReady) {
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

      if (result?.batch) {
        setBatch(result.batch);
      }

      if (result?.statistics) {
        setResultStatistics(result.statistics);
      }

      await loadDetails();

      setSuccess("Student registration import processed successfully.");
    } catch (err) {
      setError(err.message || "Failed to process student registration.");
    } finally {
      setProcessing(false);
    }
  };

  const displayedStatistics = getStatistics(
    batch,
    resultStatistics
  );

  return (
    <div className={styles.detailsPage}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.pageEyebrow}>
            STUDENT MANAGEMENT
          </span>

          <h1>Import Details</h1>

          <p>
            Review and manage your student registration import.
          </p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/coordinator/students/bulk-register")
          }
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

          <section className={styles.resultSection}>
            <h2>Import processing statistics</h2>

            <div className={styles.resultGrid}>
              <div>
                <span>Total rows</span>
                <strong>{displayedStatistics.totalRows}</strong>
              </div>

              <div>
                <span>Successful</span>
                <strong>{displayedStatistics.successfulRows}</strong>
              </div>

              <div>
                <span>Failed</span>
                <strong>{displayedStatistics.failedRows}</strong>
              </div>

              <div>
                <span>Skipped</span>
                <strong>{displayedStatistics.skippedRows}</strong>
              </div>
            </div>
          </section>

          <BulkConflictReview
            rows={rows}
            onDecision={handleDecision}
            savingRowId={savingRowId}
            disabled={processing || !isReady}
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
          Import not found. {error}
        </p>
      )}
    </div>
  );
}
