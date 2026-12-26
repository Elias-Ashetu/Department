
import React from "react";
import styles from "./GpaImportSummary.module.css";

export default function GpaImportSummary({ batch }) {
  if (!batch) return null;

  const summaryItems = [
    {
      label: "Total records",
      value: batch.totalRows ?? 0,
      className: styles.total,
    },
    {
      label: "Successful",
      value: batch.successfulRows ?? 0,
      className: styles.success,
    },
    {
      label: "Failed",
      value: batch.failedRows ?? 0,
      className: styles.failed,
    },
    {
      label: "Skipped",
      value: batch.skippedRows ?? 0,
      className: styles.skipped,
    },
  ];

  return (
    <section className={styles.summarySection}>
      <div className={styles.sectionHeading}>
        <div>
          <h2>GPA import summary</h2>
          <p>Overview of your uploaded semester GPA records.</p>
        </div>

        <span className={styles.statusBadge}>
          {batch.status || "UNKNOWN"}
        </span>
      </div>

      <div className={styles.summaryGrid}>
        {summaryItems.map((item) => (
          <div className={styles.summaryCard} key={item.label}>
            <span>{item.label}</span>
            <strong className={item.className}>{item.value}</strong>
          </div>
        ))}
      </div>

      <div className={styles.batchInformation}>
        <p>
          <strong>File:</strong> {batch.fileName || "—"}
        </p>
        <p>
          <strong>Academic year ID:</strong>{" "}
          {batch.academicYearId || "—"}
        </p>
        <p>
          <strong>Semester:</strong> {batch.semester || "—"}
        </p>
      </div>
    </section>
  );
}
