
import styles from "./CampusList.module.css";

function CampusList({ campuses, loading, onView, onEdit }) {
  if (loading) {
    return (
      <div className={styles.message}>
        Loading campuses...
      </div>
    );
  }

  if (campuses.length === 0) {
    return (
      <div className={styles.emptyState}>
        <h3>No Campuses Found</h3>
        <p>There are currently no active campuses registered.</p>
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.campusTable}>
        <thead>
          <tr>
            <th>Campus Code</th>
            <th>Campus Name</th>
            <th>Departments</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {campuses.map((campus) => (
            <tr key={campus.id}>
              <td>{campus.code}</td>
              <td>{campus.name}</td>
              <td>{campus._count?.departments ?? 0}</td>

              <td>
                <span
                  className={
                    campus.isActive
                      ? styles.activeStatus
                      : styles.inactiveStatus
                  }
                >
                  {campus.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.viewButton}
                    onClick={() => onView(campus)}
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className={styles.editButton}
                    onClick={() => onEdit(campus)}
                  >
                    Edit
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CampusList;
