
import React, { useEffect, useState } from "react";
import styles from "./BulkRegActions.module.css";

export default function BulkRegActions({
  rows = [],
  batch,
  onProcess,
  processing = false,
}) {
  const [showConfirmation, setShowConfirmation] = useState(false);

  if (!batch) return null;

  const status = String(batch.status || "").toUpperCase();

  const unresolved = rows.filter(
    (row) => row.requiresDecision && !row.decision
  ).length;

  const ready = status === "READY";

  const completed = [
    "COMPLETED",
    "COMPLETED_WITH_ERRORS",
  ].includes(status);

  const canProcess =
    ready && rows.length > 0 && unresolved === 0 && !processing;

  const handleConfirm = () => {
    if (!canProcess) return;

    setShowConfirmation(false);
    onProcess();
  };

  useEffect(() => {
    if (!showConfirmation || processing) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowConfirmation(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [showConfirmation, processing]);

  return (
    <>
      <section className={styles.bulkActionsSection}>
        <div className={styles.bulkActionsInformation}>
          <h2>
            {completed ? "Registration completed" : "Process registration"}
          </h2>

          {completed ? (
            <p className={styles.bulkCompletedMessage}>
              This import has finished processing.
              Review the final results and individual row statuses above.
            </p>
          ) : unresolved > 0 ? (
            <p className={styles.bulkWarningMessage}>
              {unresolved} conflict decision(s) still need to be completed.
            </p>
          ) : ready ? (
            <p>
              All required conflict decisions have been completed.
              You can now process this import.
            </p>
          ) : (
            <p className={styles.bulkWarningMessage}>
              This import has status: {status || "UNKNOWN"}.
              Processing is not available.
            </p>
          )}
        </div>

        {ready && (
          <button
            type="button"
            className={styles.bulkPrimaryButton}
            onClick={() => setShowConfirmation(true)}
            disabled={!canProcess}
          >
            {processing
              ? "Processing..."
              : "Process student registration"}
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
          <section
            className={styles.confirmationModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="processConfirmationTitle"
          >
            <h2 id="processConfirmationTitle">
              Confirm student registration
            </h2>

            <p>
              Are you sure you want to process this student import?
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
          </section>
        </div>
      )}
    </>
  );
}
