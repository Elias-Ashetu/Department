
import styles from "./HeadList.module.css";

function HeadList({ heads = [], onSelect }) {
  if (!heads.length) {
    return (
      <div className={styles.emptyState}>
        <h3>No Department Heads Found</h3>
        <p>There are currently no Department Head records to display.</p>
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.headTable}>
        <thead>
          <tr>
            <th>Head Name</th>
            <th>Username</th>
            <th>Department</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {heads.map((head) => {
            const assignments = head.departmentHeadAssignments || [];

            const assignment =
              assignments.find((item) => item.status === "ACTIVE") ||
              assignments[0];

            const department =
              assignment?.department?.name || "Not assigned";

            const status = !head.isActive
              ? "INACTIVE"
              : assignment?.status || "NOT ASSIGNED";

            const statusClass = {
              ACTIVE: styles.active,
              ENDED: styles.ended,
              INACTIVE: styles.inactive,
              "NOT ASSIGNED": styles.notAssigned,
            }[status];

            return (
              <tr
                key={head.id}
                onClick={() => onSelect?.(head.id, head)}
                tabIndex={0}
                role="button"
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect?.(head.id, head);
                  }
                }}
              >
                <td>
                  <div className={styles.headInfo}>
                    <span className={styles.headName}>
                      {head.name || "Unknown"}
                    </span>

                    <span className={styles.headEmail}>
                      {head.email || "No email"}
                    </span>
                  </div>
                </td>

                <td>{head.username || "No username"}</td>

                <td>{department}</td>

                <td>
                  <span
                    className={`${styles.statusBadge} ${statusClass || ""}`}
                  >
                    {status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default HeadList;
