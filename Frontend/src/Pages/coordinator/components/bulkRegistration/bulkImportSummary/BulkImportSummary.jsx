
import React from "react";
import styles from "./BulkImportSummary.module.css";

export default function BulkImportSummary({ batch }) {
  if (!batch) return null;

  const statistics = [
    {
      label: "Total rows",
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
          <h2>Import summary</h2>
          <p>{batch.fileName || "Student import"}</p>
        </div>

        <span className={styles.statusBadge}>
          {batch.status || "READY"}
        </span>
      </div>

      <div className={styles.summaryGrid}>
        {statistics.map((item) => (
          <div className={styles.summaryCard} key={item.label}>
            <span>{item.label}</span>
            <strong className={item.className}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
