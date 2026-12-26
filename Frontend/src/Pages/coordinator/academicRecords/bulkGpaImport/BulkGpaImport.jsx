
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import GpaFileUpload from "../../components/bulkGpaImport/gpaFileUpload/GpaFileUpload";

import { getAcademicYears } from "../../../../services/admin/academicYearService";

import {
  uploadGpaImport,
  getGpaImportBatches,
} from "../../../../services/coordinator/bulkGpaImportService";

import styles from "./BulkGpaImport.module.css";

export default function BulkGpaImport() {
  const navigate = useNavigate();

  const [academicYears, setAcademicYears] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadPageData = useCallback(async () => {
    try {
      setError("");

      const [yearsData, batchesData] = await Promise.all([
        getAcademicYears(),
        getGpaImportBatches(),
      ]);

      setAcademicYears(yearsData);
      setBatches(batchesData);
    } catch (err) {
      setError(err.message || "Failed to load GPA import information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const handleUpload = async (file, academicYearId, semester) => {
    try {
      setUploading(true);
      setError("");

      const batch = await uploadGpaImport(
        file,
        academicYearId,
        semester
      );

      navigate(
        `/coordinator/academic-records/bulk-gpa-import/${encodeURIComponent(batch.id)}`
      );
    } catch (err) {
      setError(err.message || "Failed to upload GPA file.");
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString();
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return String(status)
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const getStatusClass = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (normalized === "READY") return styles.ready;
    if (normalized === "COMPLETED") return styles.completed;
    if (normalized === "COMPLETED_WITH_ERRORS") {
      return styles.completedWithErrors;
    }
    if (normalized === "FAILED") return styles.failed;

    return styles.defaultStatus;
  };

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1>Bulk GPA Import</h1>
          <p>
            Upload semester GPA records, review validation results,
            and process approved records.
          </p>
        </div>
      </header>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      <GpaFileUpload
        academicYears={academicYears}
        onUpload={handleUpload}
        uploading={uploading}
      />

      <section className={styles.historySection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>GPA Import History</h2>
            <p>Review previously uploaded GPA batches.</p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={loadPageData}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className={styles.message}>Loading import history...</p>
        ) : batches.length === 0 ? (
          <p className={styles.emptyMessage}>
            No GPA imports have been uploaded yet.
          </p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.historyTable}>
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Academic Year</th>
                  <th>Semester</th>
                  <th>Total Rows</th>
                  <th>Status</th>
                  <th>Uploaded</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td className={styles.fileName}>
                      {batch.fileName || "Unnamed file"}
                    </td>
                    <td>{batch.academicYearId || "—"}</td>
                    <td>{formatStatus(batch.semester)}</td>
                    <td>{batch.totalRows ?? 0}</td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(batch.status)}`}
                      >
                        {formatStatus(batch.status)}
                      </span>
                    </td>
                    <td>
                      {formatDate(
                        batch.createdAt || batch.uploadedAt
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() =>
                          navigate(
                            `/coordinator/academic-records/bulk-gpa-import/${encodeURIComponent(batch.id)}`
                          )
                        }
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
