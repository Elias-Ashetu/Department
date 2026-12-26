
import React, { useEffect, useState } from "react";
import styles from "./GpaImportActions.module.css";

export default function GpaImportActions({
  batch,
  rows = [],
  processing = false,
  onProcess,
}) {
  const [showConfirmation, setShowConfirmation] = useState(false);

  const status = String(batch?.status || "").toUpperCase();

  const isReady = status === "READY";

  const isCompleted = [
    "COMPLETED",
    "COMPLETED_WITH_ERRORS",
  ].includes(status);

  const unresolvedConflicts = rows.filter(
    (row) =>
      row.requiresDecision === true &&
      !["UPDATE", "SKIP"].includes(
        String(row.decision || "").toUpperCase()
      )
  );

  const resolvedConflicts = rows.filter(
    (row) =>
      row.requiresDecision === true &&
      ["UPDATE", "SKIP"].includes(
        String(row.decision || "").toUpperCase()
      )
  );

  useEffect(() => {
    if (!showConfirmation) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !processing) {
        setShowConfirmation(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showConfirmation, processing]);

  const handleConfirm = async () => {
    if (!isReady || unresolvedConflicts.length > 0 || processing) {
      return;
    }

    await onProcess();
    setShowConfirmation(false);
  };

  if (!batch) return null;

  return (
    <>
      <section className={styles.bulkActionsSection}>
        <div className={styles.bulkActionsInformation}>
          <h2>
            {isCompleted
              ? "GPA import completed"
              : "Process GPA import"}
          </h2>

          {isCompleted ? (
            <p className={styles.bulkCompletedMessage}>
              This GPA import has been processed. Review the final
              results above.
            </p>
          ) : isReady ? (
            <>
              <p>
                Review your uploaded GPA records and conflict decisions
                before processing.
              </p>

              {unresolvedConflicts.length > 0 && (
                <p className={styles.bulkWarningMessage}>
                  {unresolvedConflicts.length} conflict(s) still need
                  a decision before processing.
                </p>
              )}

              {resolvedConflicts.length > 0 && (
                <p className={styles.resolvedMessage}>
                  {resolvedConflicts.length} conflict(s) resolved.
                </p>
              )}
            </>
          ) : (
            <p>
              This import has status: <strong>{status || "UNKNOWN"}</strong>.
              Processing is not available.
            </p>
          )}
        </div>

        {isReady && (
          <button
            type="button"
            className={styles.bulkPrimaryButton}
            onClick={() => setShowConfirmation(true)}
            disabled={
              processing || unresolvedConflicts.length > 0
            }
          >
            {processing ? "Processing..." : "Process GPA import"}
          </button>
        )}
      </section>

      {showConfirmation && (
        <div
          className={styles.confirmationOverlay}
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !processing
            ) {
              setShowConfirmation(false);
            }
          }}
        >
          <div
            className={styles.confirmationModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gpaConfirmationTitle"
          >
            <div className={styles.confirmationIcon}>!</div>

            <h2 id="gpaConfirmationTitle">
              Confirm GPA import
            </h2>

            <p>
              Are you sure you want to process this semester GPA
              import?
            </p>

            <div className={styles.confirmationDetails}>
              <div>
                <span>Total records</span>
                <strong>{batch.totalRows ?? rows.length}</strong>
              </div>

              <div>
                <span>Conflicts resolved</span>
                <strong>{resolvedConflicts.length}</strong>
              </div>
            </div>

            <p className={styles.confirmationNote}>
              The backend will process eligible records using your
              saved UPDATE and SKIP decisions.
            </p>

            <div className={styles.confirmationActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setShowConfirmation(false)}
                disabled={processing}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmProcessButton}
                onClick={handleConfirm}
                disabled={processing}
              >
                {processing ? "Processing..." : "Confirm and process"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
