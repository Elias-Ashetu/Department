
import styles from "./AllocationRunStatus.module.css";

function AllocationRunStatus({ status }) {
  const statusClasses = {
    PENDING: styles.pending,
    RUNNING: styles.running,
    COMPLETED: styles.completed,
    FAILED: styles.failed,
  };

  return (
    <span className={`${styles.status} ${statusClasses[status] || styles.defaultStatus}`}>
      {status || "UNKNOWN"}
    </span>
  );
}

export default AllocationRunStatus;
