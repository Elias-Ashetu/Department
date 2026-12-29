
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import GpaFileUpload from "../../components/bulkGpaImport/gpaFileUpload/GpaFileUpload";

import {
  uploadGpaImport,
  getGpaImportBatches,
} from "../../../../services/coordinator/bulkGpaImportService";

import {
  getAcademicYears,
} from "../../../../services/admin/academicYearService";

import styles from "./BulkGpaImport.module.css";

const DETAILS_PATH =
  "/coordinator/academic-records/bulk-gpa-import";

const getBatchId = (batch) => {
  const id = batch?.id;

  if (typeof id !== "string" || !id.trim()) {
    return null;
  }

  return id.trim();
};

const BulkGpaImport = () => {
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch GPA import history
  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getGpaImportBatches();

      const batchList = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      const gpaBatches = batchList.filter(
        (batch) => batch?.importType === "SEMESTER_GPA"
      );

      setBatches(gpaBatches);
    } catch (err) {
      console.error("Failed to load GPA imports:", err);
      setError(
        err.message || "Failed to load GPA import history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch academic years
  const loadAcademicYears = useCallback(async () => {
    try {
      const result = await getAcademicYears();

      const yearList = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      setAcademicYears(yearList);
    } catch (err) {
      console.error("Failed to load academic years:", err);
      setError(
        err.message || "Failed to load academic years."
      );
    }
  }, []);

  // Load data when component mounts
  useEffect(() => {
    loadBatches();
    loadAcademicYears();
  }, [loadBatches, loadAcademicYears]);

  const openBatchDetails = (batch) => {
    const batchId = getBatchId(batch);

    if (!batchId) {
      setError(
        "Cannot open import details because the batch ID is missing."
      );
      return;
    }

    navigate(
      `${DETAILS_PATH}/${encodeURIComponent(batchId)}`
    );
  };

  // Upload GPA file
  const handleUpload = async (
    file,
    academicYearId,
    semester
  ) => {
    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const result = await uploadGpaImport(
        file,
        academicYearId,
        semester
      );

      console.log("GPA IMPORT UPLOAD RESPONSE:", result);

      const batch =
        result?.data?.batch ??
        result?.batch ??
        result?.data ??
        result;

      const batchId = getBatchId(batch);

      if (!batchId) {
        throw new Error(
          "Upload response does not contain a valid batch ID. Check the upload response in the browser Network tab."
        );
      }

      setSuccess("GPA file uploaded successfully.");

      // Refresh history without blocking navigation
      loadBatches();

      navigate(
        `${DETAILS_PATH}/${encodeURIComponent(batchId)}`
      );
    } catch (err) {
      console.error("GPA upload failed:", err);

      setError(
        err.message || "Failed to upload GPA file."
      );
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleString();
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "READY":
        return styles.ready;

      case "PROCESSING":
        return styles.processing;

      case "COMPLETED":
        return styles.completed;

      case "COMPLETED_WITH_ERRORS":
        return styles.completedWithErrors;

      case "FAILED":
        return styles.failed;

      default:
        return styles.defaultStatus;
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>Bulk GPA Import</h1>
        <p>
          Upload semester GPA records and review import results.
        </p>
      </div>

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

      {/* GPA File Upload */}
      <section className={styles.uploadSection}>
        <GpaFileUpload
          onUpload={handleUpload}
          uploading={uploading}
          academicYears={academicYears}
        />
      </section>

      {/* GPA Import History */}
      <section className={styles.historySection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>GPA Import History</h2>
            <p>
              View and manage previously uploaded GPA files.
            </p>
          </div>

          <button
            type="button"
            onClick={loadBatches}
            disabled={loading}
            className={styles.refreshButton}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className={styles.message}>
            Loading GPA imports...
          </div>
        ) : batches.length === 0 ? (
          <div className={styles.emptyMessage}>
            No GPA imports found.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.historyTable}>
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Semester</th>
                  <th>Total Rows</th>
                  <th>Successful</th>
                  <th>Failed</th>
                  <th>Status</th>
                  <th>Uploaded At</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {batches.map((batch, index) => {
                  const batchId = getBatchId(batch);

                  return (
                    <tr key={batchId || `batch-${index}`}>
                      <td className={styles.fileName}>
                        {batch.fileName || "-"}
                      </td>

                      <td>{batch.semester || "-"}</td>
                      <td>{batch.totalRows ?? 0}</td>
                      <td>{batch.successfulRows ?? 0}</td>
                      <td>{batch.failedRows ?? 0}</td>

                      <td>
                        <span
                          className={`${styles.statusBadge} ${getStatusClass(
                            batch.status
                          )}`}
                        >
                          {batch.status || "UNKNOWN"}
                        </span>
                      </td>

                      <td>{formatDate(batch.uploadedAt)}</td>

                      <td>
                        <button
                          type="button"
                          className={styles.viewButton}
                          onClick={() =>
                            openBatchDetails(batch)
                          }
                          disabled={!batchId}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default BulkGpaImport;
