
import React, { useEffect, useState } from "react";
import styles from "./GpaStudentPreview.module.css";

const PAGE_SIZE = 10;

function getStatusClass(status) {
  switch (String(status || "").toUpperCase()) {
    case "SUCCESS":
    case "SUCCESSFUL":
    case "COMPLETED":
    case "IMPORTED":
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

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

export default function GpaStudentPreview({ rows = [] }) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(
    1,
    Math.ceil(rows.length / PAGE_SIZE)
  );

  // Reset pagination when records change.
  useEffect(() => {
    setCurrentPage(1);
  }, [rows]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedRows = rows.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const startRecord = rows.length === 0 ? 0 : startIndex + 1;

  const endRecord = Math.min(
    startIndex + PAGE_SIZE,
    rows.length
  );

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (!rows.length) {
    return (
      <section className={styles.previewSection}>
        <h2>GPA records preview</h2>
        <p className={styles.emptyMessage}>
          No GPA records are available for this import.
        </p>
      </section>
    );
  }

  const preferredFields = [
    "universityStudentId",
    "studentId",
    "name",
    "studentName",
    "semesterGPA",
    "semesterGpa",
    "gpa",
    "cumulativeGpa",
    "creditHours",
    "totalCredits",
    "grade",
  ];

  const allFields = [
    ...new Set(
      rows.flatMap((row) =>
        Object.keys(row.rowData || {})
      )
    ),
  ].filter((field) => field !== "regionId");

  const displayFields = [
    ...preferredFields.filter((field) =>
      allFields.includes(field)
    ),
    ...allFields.filter(
      (field) => !preferredFields.includes(field)
    ),
  ];

  const columnLabels = {
    universityStudentId: "Student ID",
    studentId: "Student ID",
    name: "Student name",
    studentName: "Student name",
    semesterGPA: "Semester GPA",
    semesterGpa: "Semester GPA",
    gpa: "GPA",
    cumulativeGpa: "Cumulative GPA",
    creditHours: "Credit hours",
    totalCredits: "Total credits",
    grade: "Grade",
  };

  return (
    <section className={styles.previewSection}>
      <div className={styles.sectionHeading}>
        <div>
          <h2>GPA records preview</h2>
          <p>
            Review the GPA records detected in your uploaded file.
          </p>
        </div>

        <span className={styles.recordCount}>
          {rows.length} records
        </span>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.gpaTable}>
          <thead>
            <tr>
              <th>Row</th>

              {displayFields.map((field) => (
                <th key={field}>
                  {columnLabels[field] || field}
                </th>
              ))}

              <th>Status</th>
              <th>Message</th>
            </tr>
          </thead>

          <tbody>
            {paginatedRows.map((row, index) => {
              const data = row.rowData || {};

              return (
                <tr key={row.id || row.rowNumber || index}>
                  <td>{row.rowNumber ?? "—"}</td>

                  {displayFields.map((field) => (
                    <td key={field}>
                      {formatValue(data[field])}
                    </td>
                  ))}

                  <td>
                    <span
                      className={`${styles.rowStatus} ${getStatusClass(
                        row.status
                      )}`}
                    >
                      {row.status || "PENDING"}
                    </span>
                  </td>

                  <td>
                    {row.errorMessage ||
                      (row.requiresDecision
                        ? "Existing GPA record requires a decision"
                        : "—")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <p className={styles.paginationInfo}>
          Showing {startRecord}–{endRecord} of {rows.length} records
        </p>

        <div className={styles.paginationControls}>
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          {Array.from(
            { length: totalPages },
            (_, index) => index + 1
          ).map((page) => (
            <button
              key={page}
              type="button"
              className={`${styles.pageButton} ${
                currentPage === page
                  ? styles.activePage
                  : ""
              }`}
              onClick={() => goToPage(page)}
              aria-current={
                currentPage === page ? "page" : undefined
              }
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            className={styles.pageButton}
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
