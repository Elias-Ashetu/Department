
import React from "react";
import styles from "./BulkConflictReview.module.css";

export default function BulkConflictReview({
  rows = [],
  onDecision,
  savingRowId,
  disabled = false,
}) {
  const conflicts = rows.filter((row) => row.requiresDecision);

  if (!conflicts.length) return null;

  return (
    <section className={styles.bulkConflictSection}>
      <div className={styles.bulkSectionHeading}>
        <div>
          <h2>Existing student conflicts</h2>
          <p>
            These records match existing students. Choose what to do with each
            record before processing.
          </p>
        </div>

        <span className={styles.bulkConflictCount}>
          {conflicts.length} require decisions
        </span>
      </div>

      <div className={styles.bulkConflictList}>
        {conflicts.map((row) => {
          const data = row.rowData || {};
          const existing = row.existingData || {};
          const isSaving = savingRowId === row.id;

          return (
            <article
              className={styles.bulkConflictCard}
              key={row.id}
            >
              <div className={styles.bulkConflictInformation}>
                <div>
                  <strong>
                    {row.universityStudentId ||
                      data.universityStudentId ||
                      "Unknown student ID"}
                  </strong>

                  <span>
                    Spreadsheet row: {row.rowNumber}
                  </span>
                </div>

                <p>
                  Existing record:{" "}
                  {existing.fullName ||
                    existing.name ||
                    existing.universityStudentId ||
                    "Matching student record"}
                </p>

                {row.errorMessage && (
                  <p className={styles.bulkConflictError}>
                    {row.errorMessage}
                  </p>
                )}
              </div>

              <div className={styles.bulkConflictActions}>
                <button
                  type="button"
                  className={`${styles.bulkDecisionButton} ${
                    row.decision === "UPDATE" ? styles.selected : ""
                  }`}
                  onClick={() => onDecision(row.id, "UPDATE")}
                  disabled={disabled || isSaving}
                >
                  {isSaving ? "Saving..." : "Update existing"}
                </button>

                <button
                  type="button"
                  className={`${styles.bulkDecisionButton} ${
                    row.decision === "SKIP" ? styles.selectedSkip : ""
                  }`}
                  onClick={() => onDecision(row.id, "SKIP")}
                  disabled={disabled || isSaving}
                >
                  {isSaving ? "Saving..." : "Skip row"}
                </button>
              </div>

              <div className={styles.bulkCurrentDecision}>
                Decision:{" "}
                <strong>{row.decision || "Not selected"}</strong>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
