
import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import GpaImportSummary from "../../components/bulkGpaImport/gpaImportSummary/GpaImportSummary";
import GpaStudentPreview from "../../components/bulkGpaImport/gpaStudentPreview/GpaStudentPreview";
import GpaConflictReview from "../../components/bulkGpaImport/gpaConflictReview/GpaConflictReview";
import GpaImportActions from "../../components/bulkGpaImport/gpaImportActions/GpaImportActions";

import {
  getGpaImportBatch,
  getGpaImportRows,
  setGpaImportDecision,
  processGpaImport,
} from "../../../../services/coordinator/bulkGpaImportService";

import styles from "./BulkGpaImportDetails.module.css";

export default function BulkGpaImportDetails() {
  const { batchId, id } = useParams();
  const currentBatchId = batchId || id;

  const navigate = useNavigate();

  const [batch, setBatch] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingRowId, setSavingRowId] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDetails = useCallback(async () => {
    if (
      !currentBatchId ||
      currentBatchId === "undefined" ||
      currentBatchId === "null"
    ) {
      setError("Import batch ID is missing. Please return to import history.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [batchData, rowData] = await Promise.all([
        getGpaImportBatch(currentBatchId),
        getGpaImportRows(currentBatchId),
      ]);

      setBatch(batchData);
      setRows(rowData);
    } catch (err) {
      setError(err.message || "Failed to load GPA import details.");
    } finally {
      setLoading(false);
    }
  }, [currentBatchId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleDecision = async (rowId, decision) => {
    try {
      setSavingRowId(rowId);
      setError("");
      setSuccess("");

      await setGpaImportDecision(currentBatchId, rowId, decision);

      const updatedRows = await getGpaImportRows(currentBatchId);
      setRows(updatedRows);

      setSuccess("Conflict decision saved successfully.");
    } catch (err) {
      setError(err.message || "Failed to save conflict decision.");
    } finally {
      setSavingRowId(null);
    }
  };

  const handleProcess = async () => {
    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      const result = await processGpaImport(currentBatchId);

      const [updatedBatch, updatedRows] = await Promise.all([
        getGpaImportBatch(currentBatchId),
        getGpaImportRows(currentBatchId),
      ]);

      setBatch(updatedBatch);
      setRows(updatedRows);

      setSuccess(result?.message || "GPA import processed successfully.");

      return true;
    } catch (err) {
      setError(err.message || "Failed to process GPA import.");
      return false;
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.message}>
          Loading GPA import details...
        </p>
      </div>
    );
  }

  if (!batch && error) {
    return (
      <div className={styles.page}>
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>

          <h1>GPA Import Details</h1>
          <p>Review uploaded GPA records and resolve conflicts.</p>
        </div>
      </header>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className={styles.successMessage} role="status">
          {success}
        </div>
      )}

      <GpaImportSummary batch={batch} />

      <GpaConflictReview
        rows={rows}
        onDecision={handleDecision}
        savingRowId={savingRowId}
        disabled={
          processing ||
          String(batch?.status || "").toUpperCase() !== "READY"
        }
      />

      <GpaStudentPreview rows={rows} />

      <GpaImportActions
        batch={batch}
        rows={rows}
        processing={processing}
        onProcess={handleProcess}
      />
    </main>
  );
}
