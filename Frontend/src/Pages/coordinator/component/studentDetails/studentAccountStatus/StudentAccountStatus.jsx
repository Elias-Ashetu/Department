
import {
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import styles from "./StudentAccountStatus.module.css";

const StudentAccountStatus = ({
  user,
  loading,
  error,
  success,
  onUpdateStatus,
}) => {
  const isActive = user?.isActive;

  return (
    <section className={styles.section}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <div className={styles.headingIcon}>
          <ShieldCheck size={21} />
        </div>

        <div>
          <h2>Student Account Status</h2>
          <p>Manage the student's access to the system.</p>
        </div>
      </div>

      {/* Account Status */}
      <div className={styles.statusContent}>
        <div className={styles.statusInfo}>
          <span className={styles.statusLabel}>Account Status</span>

          {typeof isActive === "boolean" ? (
            <span
              className={`${styles.statusBadge} ${
                isActive ? styles.active : styles.inactive
              }`}
            >
              <span className={styles.statusDot} />
              {isActive ? "Active" : "Inactive"}
            </span>
          ) : (
            <span className={`${styles.statusBadge} ${styles.unknown}`}>
              Not available
            </span>
          )}
        </div>

        <button
          type="button"
          className={`${styles.statusButton} ${
            isActive ? styles.deactivate : styles.activate
          }`}
          onClick={onUpdateStatus}
          disabled={loading || typeof isActive !== "boolean"}
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className={styles.spinner} />
              Updating...
            </>
          ) : (
            <>
              <ShieldCheck size={17} />
              {isActive ? "Deactivate Account" : "Activate Account"}
            </>
          )}
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={17} />
          <span>{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      {/* Inactive Account Warning */}
      {isActive === false && (
        <p className={styles.warning}>
          This account is inactive. The student cannot log in until
          the account is activated again.
        </p>
      )}
    </section>
  );
};

export default StudentAccountStatus;
