
import React, { useEffect, useMemo, useState } from "react";
import styles from "./BulkConflictReview.module.css";

const PAGE_SIZE = 5;

export default function BulkConflictReview({
  rows = [],
  onDecision,
  savingRowId,
  disabled = false,
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const conflicts = useMemo(
    () => rows.filter((row) => row.requiresDecision),
    [rows]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(conflicts.length / PAGE_SIZE)
  );

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const currentConflicts = conflicts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const unresolvedCount = conflicts.filter(
    (row) => !row.decision
  ).length;

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  if (!conflicts.length) return null;

  return (
    <section className={styles.bulkConflictSection}>
      <div className={styles.bulkSectionHeading}>
        <div>
          <h2>Existing student conflicts</h2>
          <p>
            These records match existing students. Choose what to do
            with each record before processing.
          </p>
        </div>

        <span className={styles.bulkConflictCount}>
          {conflicts.length} require decisions
        </span>
      </div>

      <div className={styles.bulkConflictProgress}>
        <span>
          {conflicts.length - unresolvedCount} of {conflicts.length} decisions completed
        </span>

        {unresolvedCount > 0 ? (
          <span className={styles.bulkUnresolved}>
            {unresolvedCount} remaining
          </span>
        ) : (
          <span className={styles.bulkResolved}>
            All decisions completed
          </span>
        )}
      </div>

      <div className={styles.bulkConflictList}>
        {currentConflicts.map((row) => {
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
                    Spreadsheet row: {row.rowNumber ?? "—"}
                  </span>
                </div>

                <p>
                  Existing record:{" "}
                  {existing.fullName ||
                    existing.name ||
                    existing.universityStudentId ||
                    "Matching student record"}
                </p>

                <p>
                  Imported record:{" "}
                  {data.fullName ||
                    data.name ||
                    "Student information"}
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
                  {isSaving && row.decision !== "UPDATE"
                    ? "Saving..."
                    : "Update existing"}
                </button>

                <button
                  type="button"
                  className={`${styles.bulkDecisionButton} ${
                    row.decision === "SKIP" ? styles.selectedSkip : ""
                  }`}
                  onClick={() => onDecision(row.id, "SKIP")}
                  disabled={disabled || isSaving}
                >
                  {isSaving && row.decision !== "SKIP"
                    ? "Saving..."
                    : "Skip row"}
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

      <div className={styles.bulkConflictPagination}>
        <span>
          Showing {startIndex + 1}–
          {Math.min(startIndex + PAGE_SIZE, conflicts.length)} of{" "}
          {conflicts.length} conflicts
        </span>

        <div>
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <span>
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
