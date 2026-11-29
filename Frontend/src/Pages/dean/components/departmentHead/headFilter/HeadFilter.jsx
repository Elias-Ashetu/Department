
import styles from "./HeadFilter.module.css";

function HeadFilter({
  status,
  onStatusChange,
  assignmentFilter,
  onAssignmentFilterChange,
  onCreate,
  onAssign,
}) {
  return (
    <div className={styles.filterWrapper}>

      {/* Left Side: Create Head and Status */}
      <div className={styles.filterSide}>

        <button
          type="button"
          className={styles.actionButton}
          onClick={onCreate}
        >
          + Create Head
        </button>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>
            Status
          </span>

          <div className={styles.filterContainer}>
            {[
              { label: "All", value: "" },
              { label: "Active", value: "ACTIVE" },
              { label: "Ended", value: "ENDED" },
            ].map((item) => (
              <button
                key={item.value || "all"}
                type="button"
                className={
                  status === item.value ? styles.active : ""
                }
                onClick={() => onStatusChange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Right Side: Assign Head and Department Assignment */}
      <div className={styles.filterSide}>

        <button
          type="button"
          className={styles.actionButton}
          onClick={onAssign}
        >
          + Assign Head
        </button>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>
            Department Assignment
          </span>

          <div className={styles.filterContainer}>
            {[
              { label: "All", value: "ALL" },
              { label: "Assigned", value: "ASSIGNED" },
              { label: "Unassigned", value: "UNASSIGNED" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                className={
                  assignmentFilter === item.value
                    ? styles.active
                    : ""
                }
                onClick={() =>
                  onAssignmentFilterChange(item.value)
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

export default HeadFilter;
