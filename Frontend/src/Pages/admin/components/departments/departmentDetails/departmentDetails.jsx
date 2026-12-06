
import styles from "./DepartmentDetails.module.css";

function DepartmentDetails({
  department,
  loading,
  error,
  onBack,
  onEdit,
}) {
  if (loading) {
    return (
      <div className={styles.message}>
        Loading department details...
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <p>{error}</p>

        <button type="button" onClick={onBack}>
          Back to Departments
        </button>
      </div>
    );
  }

  if (!department) return null;

  return (
    <div className={styles.detailsPage}>
      <div className={styles.detailsNavigation}>
        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
        >
          ← Back to Departments
        </button>

        <button
          type="button"
          className={styles.editButton}
          onClick={() => onEdit(department)}
        >
          Edit Department
        </button>
      </div>

      <div className={styles.detailsCard}>
        <div className={styles.detailsHeader}>
          <div>
            <h2>{department.name}</h2>
            <p>Department Code: {department.code}</p>
          </div>

          <span
            className={
              department.isActive
                ? styles.activeStatus
                : styles.inactiveStatus
            }
          >
            {department.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        <section className={styles.section}>
          <h3>Department Information</h3>

          <div className={styles.infoGrid}>
            <div>
              <span>Department Name</span>
              <strong>{department.name || "-"}</strong>
            </div>

            <div>
              <span>Department Code</span>
              <strong>{department.code || "-"}</strong>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3>Campus Information</h3>

          <div className={styles.infoGrid}>
            <div>
              <span>Campus Name</span>
              <strong>{department.campus?.name || "-"}</strong>
            </div>

            <div>
              <span>Campus Code</span>
              <strong>{department.campus?.code || "-"}</strong>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3>School Information</h3>

          <div className={styles.infoGrid}>
            <div>
              <span>School Name</span>
              <strong>{department.school?.name || "-"}</strong>
            </div>

            <div>
              <span>School Code</span>
              <strong>{department.school?.code || "-"}</strong>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3>Department Head Assignments</h3>

          {department.headAssignments?.length > 0 ? (
            <div className={styles.assignmentList}>
              {department.headAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className={styles.assignmentItem}
                >
                  <div>
                    <span>Department Head</span>
                    <strong>{assignment.user?.name || "-"}</strong>
                  </div>

                  <div>
                    <span>Assignment Type</span>
                    <strong>{assignment.assignmentType || "-"}</strong>
                  </div>

                  <div>
                    <span>Start Date</span>
                    <strong>
                      {assignment.startDate
                        ? new Date(
                            assignment.startDate
                          ).toLocaleDateString()
                        : "-"}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.emptyAssignments}>
              No Department Head assigned to this department.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default DepartmentDetails;
