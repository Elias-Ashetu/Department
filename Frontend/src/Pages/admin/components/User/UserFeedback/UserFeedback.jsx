
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import styles from "./UserFeedback.module.css";

export default function UserFeedback({
  successMessage,
  actionError,
  onClearSuccess,
}) {
  return (
    <>
      {successMessage && (
        <div className={styles.success} role="status">
          <div className={styles.message}>
            <CheckCircle2 size={18} />
            <span>{successMessage}</span>
          </div>

          <button
            type="button"
            onClick={onClearSuccess}
            className={styles.closeButton}
            aria-label="Close success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {actionError && (
        <div className={styles.error} role="alert">
          <AlertCircle size={18} />
          <span>{actionError}</span>
        </div>
      )}
    </>
  );
}
