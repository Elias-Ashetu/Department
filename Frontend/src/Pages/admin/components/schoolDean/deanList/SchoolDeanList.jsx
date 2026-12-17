
import { Eye, RefreshCw, Search, Users } from "lucide-react";
import styles from "./SchoolDeanList.module.css";

const SchoolDeanList = ({
  deans,
  loading,
  statusFilter,
  pagination,
  onStatusChange,
  onPageChange,
  onView,
}) => {
  const getActiveAssignment = (dean) =>
    dean.schoolDeanAssignments?.find(
      (assignment) => assignment.status === "ACTIVE"
    );

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <div className={styles.title}>
          <Users size={20} />
          <h2>School Deans</h2>
          <span>{pagination?.total ?? deans.length}</span>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterGroup}>
            <Search size={16} />

            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
            >
              <option value="">All Accounts</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={styles.message}>
          <RefreshCw size={20} className={styles.spinner} />
          <p>Loading dean records...</p>
        </div>
      ) : deans.length === 0 ? (
        <div className={styles.message}>
          <Users size={30} />
          <p>No dean records found.</p>
        </div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Dean</th>
                  <th>Employee ID</th>
                  <th>School Assignment</th>
                  <th>Account Status</th>
                  <th>Assignment Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {deans.map((dean) => {
                  const assignment = getActiveAssignment(dean);

                  return (
                    <tr key={dean.id}>
                      <td>
                        <div className={styles.deanInfo}>
                          <strong>{dean.name}</strong>
                          <span>{dean.email}</span>
                        </div>
                      </td>

                      <td>
                        {dean.employeeProfile?.employeeId || "—"}
                      </td>

                      <td>
                        {assignment?.school?.name || "Not assigned"}
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${
                            dean.isActive
                              ? styles.active
                              : styles.inactive
                          }`}
                        >
                          {dean.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`${styles.badge} ${
                            assignment
                              ? styles.assigned
                              : styles.unassigned
                          }`}
                        >
                          {assignment ? "Assigned" : "Not assigned"}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className={styles.viewButton}
                          onClick={() => onView(dean.id)}
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && (
            <div className={styles.pagination}>
              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <div>
                <button
                  type="button"
                  disabled={pagination.currentPage <= 1}
                  onClick={() => onPageChange(pagination.currentPage - 1)}
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    pagination.currentPage >= pagination.totalPages
                  }
                  onClick={() => onPageChange(pagination.currentPage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SchoolDeanList;
