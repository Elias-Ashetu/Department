
import React from "react";
import styles from "./BulkImportSummary.module.css";

export default function BulkImportSummary({ batch }) {
  if (!batch) {
    return (
      <section className={styles.summarySection}>
        <h2>Import summary</h2>
        <p>Import batch information is unavailable.</p>
      </section>
    );
  }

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

  const uploadedAt = batch.uploadedAt
    ? new Date(batch.uploadedAt).toLocaleString()
    : "—";

  return (
    <section className={styles.summarySection}>
      <div className={styles.sectionHeading}>
        <div>
          <h2>Import summary</h2>
          <p>{batch.fileName || "Student import"}</p>
        </div>

        <span className={styles.statusBadge}>
          {String(batch.status || "UNKNOWN").replaceAll("_", " ")}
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

      <div className={styles.summaryMetadata}>
        <p>
          <strong>Uploaded by:</strong>{" "}
          {batch.uploader?.name || "—"}
        </p>

        <p>
          <strong>Uploaded at:</strong> {uploadedAt}
        </p>

        <p>
          <strong>Format:</strong> {batch.fileFormat || "—"}
        </p>
      </div>
    </section>
  );
}
