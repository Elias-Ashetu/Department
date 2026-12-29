
import React, { useEffect, useState } from "react";
import styles from "./BulkStudentPreview.module.css";

const PAGE_SIZE = 10;

function getStatusClass(status) {
  switch (String(status || "").toUpperCase()) {
    case "SUCCESS":
    case "SUCCESSFUL":
    case "COMPLETED":
      return styles.rowSuccess;

    case "FAILED":
    case "ERROR":
      return styles.rowFailed;

    case "SKIPPED":
      return styles.rowSkipped;

    case "PENDING":
      return styles.rowPending;

    default:
      return styles.rowDefault;
  }
}

export default function BulkStudentPreview({ rows = [] }) {
  const [currentPage, setCurrentPage] = useState(1);

  const safeRows = Array.isArray(rows) ? rows : [];
  const totalPages = Math.max(1, Math.ceil(safeRows.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [rows]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, safeRows.length);
  const currentRows = safeRows.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
  };

  if (!safeRows.length) {
    return (
      <section className={styles.bulkPreviewSection}>
        <h2>Student preview</h2>
        <p className={styles.bulkEmptyMessage}>
          No student rows are available for this import.
        </p>
      </section>
    );
  }

  return (
    <section className={styles.bulkPreviewSection}>
      <div className={styles.bulkSectionHeading}>
        <div>
          <h2>Student preview</h2>
          <p>Review the records detected in your uploaded file.</p>
        </div>

        <span>{safeRows.length} total records</span>
      </div>

      <div className={styles.bulkTableWrapper}>
        <table className={styles.bulkStudentTable}>
          <thead>
            <tr>
              <th>Row</th>
              <th>Student ID</th>
              <th>Name</th>
              <th>Gender</th>
              <th>Enrollment year</th>
              <th>Status</th>
              <th>Message</th>
            </tr>
          </thead>

          <tbody>
            {currentRows.map((row, index) => {
              const data = row.rowData || {};

              const studentName =
                data.fullName ||
                data.name ||
                [
                  data.firstName,
                  data.middleName,
                  data.lastName,
                ]
                  .filter(Boolean)
                  .join(" ") ||
                "—";

              return (
                <tr key={row.id || `${row.rowNumber}-${index}`}>
                  <td>{row.rowNumber ?? "—"}</td>

                  <td>
                    {row.universityStudentId ||
                      data.universityStudentId ||
                      "—"}
                  </td>

                  <td>{studentName}</td>
                  <td>{data.gender || "—"}</td>
                  <td>{data.enrollmentYear ?? "—"}</td>

                  <td>
                    <span
                      className={`${styles.bulkRowStatus} ${getStatusClass(
                        row.status
                      )}`}
                    >
                      {row.status || "PENDING"}
                    </span>
                  </td>

                  <td>
                    {row.errorMessage ||
                      (row.requiresDecision
                        ? "Existing student requires a decision"
                        : "—")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span className={styles.paginationInfo}>
          Showing {startIndex + 1}–{endIndex} of {safeRows.length} records
        </span>

        <div className={styles.paginationControls}>
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span className={styles.pageIndicator}>
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
