
import styles from "./SchoolDetail.module.css";

function SchoolDetail({ school, loading, onClose, onEdit }) {
  if (loading) {
    return (
      <div className={styles.schoolDetail}>
        <p className={styles.message}>Loading school details...</p>
      </div>
    );
  }

  if (!school) {
    return null;
  }

  return (
    <div className={styles.schoolDetail}>
      <div className={styles.detailHeader}>
        <div>
          <h2>School Details</h2>
          <p>View complete school information.</p>
        </div>

        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
        >
          Close
        </button>
      </div>

      <div className={styles.schoolOverview}>
        <div>
          <span>School Name</span>
          <h3>{school.name}</h3>
        </div>

        <span
          className={
            school.isActive
              ? styles.activeStatus
              : styles.inactiveStatus
          }
        >
          {school.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <span>School Code</span>
          <p>{school.code || "Not provided"}</p>
        </div>

        <div className={styles.detailItem}>
          <span>Total Departments</span>
          <p>
            {school._count?.departments ??
              school.departments?.length ??
              0}
          </p>
        </div>
      </div>

      <div className={styles.detailSection}>
        <h3>Description</h3>
        <p>{school.description || "No description provided."}</p>
      </div>

      <div className={styles.detailSection}>
        <h3>Vision</h3>
        <p>{school.vision || "No vision provided."}</p>
      </div>

      <div className={styles.detailSection}>
        <h3>Mission</h3>
        <p>{school.mission || "No mission provided."}</p>
      </div>

      <div className={styles.detailSection}>
        <h3>Objectives</h3>
        <p>{school.objectives || "No objectives provided."}</p>
      </div>

      <div className={styles.detailActions}>
        <button
          type="button"
          className={styles.editButton}
          onClick={() => onEdit(school)}
        >
          Edit School
        </button>
      </div>
    </div>
  );
}

export default SchoolDetail;
