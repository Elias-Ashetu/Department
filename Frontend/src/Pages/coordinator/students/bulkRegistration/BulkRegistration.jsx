
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  uploadStudentImport,
  getStudentImportBatches,
} from "../../../../services/coordinator/bulkRegistrationService";

import BulkFileUpload from "../../components/bulkRegistration/bulkFileUpload/BulkFileUpload";

import styles from "./BulkRegistration.module.css";

export default function BulkRegistration() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);

    try {
      const batches = await getStudentImportBatches();
      setHistory(batches);
    } catch (err) {
      setError(err.message || "Failed to load import history.");
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleUpload = async (file) => {
    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const uploadedBatch = await uploadStudentImport(file);

      if (!uploadedBatch?.id) {
        throw new Error("No import batch ID was returned by the server.");
      }

      setSuccess(
        `File uploaded successfully. Import Batch ID: ${uploadedBatch.id}`
      );

      await loadHistory();

      navigate(
        `/coordinator/students/bulk-register/${encodeURIComponent(
          uploadedBatch.id
        )}`
      );
    } catch (err) {
      setError(err.message || "Student file upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSelectHistory = (batchId) => {
    navigate(
      `/coordinator/students/bulk-register/${encodeURIComponent(batchId)}`
    );
  };

  return (
    <div className={styles.bulkPage}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.pageEyebrow}>STUDENT MANAGEMENT</span>
          <h1>Bulk Student Registration</h1>
          <p>
            Register multiple students using a CSV or Excel spreadsheet.
          </p>
        </div>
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

      <BulkFileUpload
        onUpload={handleUpload}
        uploading={uploading}
      />

      <section className={styles.historySection}>
        <div className={styles.historyHeading}>
          <div>
            <h2>Recent student imports</h2>
            <p>View previously uploaded student registration files.</p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={loadHistory}
            disabled={loadingHistory}
          >
            {loadingHistory ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loadingHistory ? (
          <p className={styles.emptyMessage}>
            Loading import history...
          </p>
        ) : history.length === 0 ? (
          <p className={styles.emptyMessage}>
            No student import history is available.
          </p>
        ) : (
          <div className={styles.historyList}>
            {history.map((item) => (
              <button
                type="button"
                className={styles.historyItem}
                key={item.id}
                onClick={() => handleSelectHistory(item.id)}
              >
                <span className={styles.historyFile}>
                  <strong>{item.fileName || "Unnamed file"}</strong>

                  <small>
                    {item.uploadedAt
                      ? new Date(item.uploadedAt).toLocaleString()
                      : "Date unavailable"}
                  </small>

                  <small>
                    Batch ID: {item.id}
                  </small>
                </span>

                <span className={styles.historyCounts}>
                  {item.totalRows ?? 0} rows
                </span>

                <span className={styles.historyStatus}>
                  {item.status || "UNKNOWN"}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
