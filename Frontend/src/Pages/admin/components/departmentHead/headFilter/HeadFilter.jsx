
import styles from "./HeadFilter.module.css";

function HeadFilter({
  status,
  onStatusChange,
  assignmentFilter,
  onAssignmentFilterChange,
  onAssign,
}) {
  return (
    <div className={styles.filterWrapper}>

      {/* Assign Head Action */}
      <div className={styles.actionSection}>
        <button
          type="button"
          className={styles.actionButton}
          onClick={onAssign}
        >
          + Assign Head
        </button>
      </div>

      {/* Filter Groups */}
      <div className={styles.filtersSection}>

        {/* Account Status Filter */}
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>
            Account Status
          </span>

          <div className={styles.filterContainer}>
            {[
              { label: "All", value: "" },
              { label: "Active", value: "ACTIVE" },
              { label: "Inactive", value: "INACTIVE" },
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

        {/* Department Assignment Filter */}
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
