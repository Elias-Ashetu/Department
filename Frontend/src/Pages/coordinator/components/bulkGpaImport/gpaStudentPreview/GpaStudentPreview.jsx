
import React from "react";
import styles from "./GpaStudentPreview.module.css";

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
  ];

  const displayFields = [
    ...preferredFields.filter((field) => allFields.includes(field)),
    ...allFields.filter((field) => !preferredFields.includes(field)),
  ];

  const columnLabels = {
    universityStudentId: "Student ID",
    studentId: "Student ID",
    name: "Student name",
    studentName: "Student name",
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
          <p>Review the GPA records detected in your uploaded file.</p>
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
            {rows.map((row) => {
              const data = row.rowData || {};

              return (
                <tr key={row.id}>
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
    </section>
  );
}
