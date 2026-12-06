
import styles from "./RegionList.module.css";

function RegionList({
  regions,
  loading,
  onView,
  onEdit,
  onToggleStatus,
  statusUpdatingId,
}) {
  if (loading) {
    return (
      <div className={styles.message}>
        Loading regions...
      </div>
    );
  }

  if (regions.length === 0) {
    return (
      <div className={styles.emptyState}>
        <h3>No Regions Found</h3>
        <p>There are currently no regions registered.</p>
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.regionTable}>
        <thead>
          <tr>
            <th>Region Code</th>
            <th>Region Name</th>
            <th>Developing Region</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {regions.map((region) => (
            <tr key={region.id}>
              <td>{region.code}</td>

              <td>{region.name}</td>

              <td>
                <span
                  className={
                    region.isDevelopingRegion
                      ? styles.developing
                      : styles.notDeveloping
                  }
                >
                  {region.isDevelopingRegion ? "Yes" : "No"}
                </span>
              </td>

              <td>
                <span
                  className={
                    region.isActive
                      ? styles.activeStatus
                      : styles.inactiveStatus
                  }
                >
                  {region.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.viewButton}
                    onClick={() => onView(region)}
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className={styles.editButton}
                    onClick={() => onEdit(region)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className={
                      region.isActive
                        ? styles.deactivateButton
                        : styles.activateButton
                    }
                    onClick={() => onToggleStatus(region)}
                    disabled={statusUpdatingId === region.id}
                  >
                    {statusUpdatingId === region.id
                      ? "Updating..."
                      : region.isActive
                        ? "Deactivate"
                        : "Activate"}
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

export default RegionList;
