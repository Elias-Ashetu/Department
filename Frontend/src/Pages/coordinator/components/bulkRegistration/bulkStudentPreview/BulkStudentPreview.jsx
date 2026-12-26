
import React from "react";
import styles from "./BulkStudentPreview.module.css";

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
  if (!rows.length) {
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
          <p>
            Review the records detected in your uploaded file.
          </p>
        </div>

        <span>{rows.length} records</span>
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
            {rows.map((row) => {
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
                <tr key={row.id}>
                  <td>{row.rowNumber ?? "—"}</td>

                  <td>
                    {row.universityStudentId ||
                      data.universityStudentId ||
                      "—"}
                  </td>

                  <td>{studentName}</td>

                  <td>{data.gender || "—"}</td>

                  <td>{data.enrollmentYear || "—"}</td>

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
    </section>
  );
}
