
import SchoolFilters from "./SchoolFilters.jsx";
import SchoolPagination from "./SchoolPagination.jsx";
import styles from "./SchoolList.module.css";

function SchoolList({
  schools = [],
  loading,
  search,
  statusFilter,
  pagination,
  onSearchChange,
  onStatusChange,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  return (
    <div className={styles.schoolList}>
      <div className={styles.listHeader}>
        <div>
          <h2>Schools</h2>
          <p>Manage all schools in Wollega University.</p>
        </div>
        <span className={styles.schoolCount}>
          {schools.length} schools
        </span>
      </div>

      <SchoolFilters
        search={search}
        statusFilter={statusFilter}
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />

      {loading ? (
        <p className={styles.message}>Loading schools...</p>
      ) : schools.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>No schools found</h3>
          <p>
            There are no schools matching your search or selected filter.
          </p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.schoolTable}>
            <thead>
              <tr>
                <th>Code</th>
                <th>School Name</th>
                <th>Departments</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {schools.map((school) => (
                <tr key={school.id}>
                  <td>{school.code}</td>
                  <td>{school.name}</td>
                  <td>{school._count?.departments ?? 0}</td>

                  <td>
                    <span
                      className={
                        school.isActive
                          ? styles.activeStatus
                          : styles.inactiveStatus
                      }
                    >
                      {school.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        onClick={() => onView(school.id)}
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(school)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onToggleStatus(school.id, !school.isActive)
                        }
                      >
                        {school.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => onDelete(school.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && pagination && pagination.totalPages > 1 && (
        <SchoolPagination
          pagination={pagination}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

export default SchoolList;
