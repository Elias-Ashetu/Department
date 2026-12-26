
import React from "react";
import styles from "./GpaConflictReview.module.css";

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function getStudentId(row) {
  return (
    row.universityStudentId ||
    row.rowData?.universityStudentId ||
    row.rowData?.studentId ||
    "Unknown student"
  );
}

export default function GpaConflictReview({
  rows = [],
  onDecision,
  savingRowId = null,
  disabled = false,
}) {
  const conflictRows = rows.filter(
    (row) => row.requiresDecision === true
  );

  if (!conflictRows.length) {
    return (
      <section className={styles.conflictSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>GPA conflicts</h2>
            <p>Review existing semester GPA records.</p>
          </div>
        </div>

        <div className={styles.emptyMessage}>
          No existing GPA conflicts require a decision.
        </div>
      </section>
    );
  }

  return (
    <section className={styles.conflictSection}>
      <div className={styles.sectionHeading}>
        <div>
          <h2>GPA conflict review</h2>
          <p>
            Some students already have GPA records for this academic
            year and semester. Choose how each record should be handled.
          </p>
        </div>

        <span className={styles.conflictCount}>
          {conflictRows.length} conflicts
        </span>
      </div>

      <div className={styles.conflictList}>
        {conflictRows.map((row) => {
          const currentDecision = String(
            row.decision || ""
          ).toUpperCase();

          const saving = savingRowId === row.id;
          const rowData = row.rowData || {};
          const existingData = row.existingData || {};

          const studentName =
            rowData.name ||
            rowData.studentName ||
            existingData.name ||
            existingData.studentName ||
            "Unknown student";

          return (
            <article className={styles.conflictCard} key={row.id}>
              <div className={styles.conflictInformation}>
                <div className={styles.conflictHeader}>
                  <div>
                    <h3>{studentName}</h3>
                    <p>
                      Student ID: {getStudentId(row)}
                    </p>
                    <span className={styles.rowNumber}>
                      Spreadsheet row {row.rowNumber ?? "—"}
                    </span>
                  </div>

                  <span className={styles.existingBadge}>
                    Existing GPA
                  </span>
                </div>

                {row.errorMessage && (
                  <p className={styles.conflictError}>
                    {row.errorMessage}
                  </p>
                )}

                <div className={styles.comparisonGrid}>
                  <div className={styles.comparisonCard}>
                    <h4>Uploaded GPA data</h4>

                    {Object.entries(rowData).map(([key, value]) => (
                      <div className={styles.dataRow} key={key}>
                        <span>{key}</span>
                        <strong>{formatValue(value)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className={styles.comparisonCard}>
                    <h4>Existing GPA data</h4>

                    {Object.keys(existingData).length > 0 ? (
                      Object.entries(existingData).map(([key, value]) => (
                        <div className={styles.dataRow} key={key}>
                          <span>{key}</span>
                          <strong>{formatValue(value)}</strong>
                        </div>
                      ))
                    ) : (
                      <p className={styles.noExistingData}>
                        No existing data snapshot available.
                      </p>
                    )}
                  </div>
                </div>

                {currentDecision && (
                  <div className={styles.currentDecision}>
                    Current decision: <strong>{currentDecision}</strong>
                  </div>
                )}
              </div>

              <div className={styles.conflictActions}>
                <button
                  type="button"
                  className={`${styles.decisionButton} ${
                    currentDecision === "UPDATE" ? styles.selectedUpdate : ""
                  }`}
                  onClick={() => onDecision(row.id, "UPDATE")}
                  disabled={disabled || saving || currentDecision === "UPDATE"}
                >
                  {saving && currentDecision !== "UPDATE"
                    ? "Saving..."
                    : "Update existing"}
                </button>

                <button
                  type="button"
                  className={`${styles.decisionButton} ${
                    currentDecision === "SKIP" ? styles.selectedSkip : ""
                  }`}
                  onClick={() => onDecision(row.id, "SKIP")}
                  disabled={disabled || saving || currentDecision === "SKIP"}
                >
                  Skip record
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
