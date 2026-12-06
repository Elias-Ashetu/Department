
import { useEffect, useState } from "react";

import { getCampusById } from "../../../../../services/admin/campusService.js";

import styles from "./CampusDetail.module.css";

function CampusDetails({ campusId, onBack }) {
  const [campus, setCampus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCampusDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getCampusById(campusId);
        setCampus(result.data);
      } catch (err) {
        console.error("Fetch campus details error:", err);
        setError(err.message || "Unable to load campus details.");
      } finally {
        setLoading(false);
      }
    };

    if (campusId) {
      fetchCampusDetails();
    }
  }, [campusId]);

  if (loading) {
    return <div className={styles.message}>Loading campus details...</div>;
  }

  if (error) {
    return (
      <div className={styles.message}>
        <p>{error}</p>
        <button onClick={onBack}>Back to Campuses</button>
      </div>
    );
  }

  if (!campus) {
    return <div className={styles.message}>Campus not found.</div>;
  }

  return (
    <div className={styles.detailsContainer}>
      <div className={styles.header}>
        <div>
          <h2>Campus Details</h2>
          <p>View campus information and associated departments.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
        >
          Back to Campuses
        </button>
      </div>

      <div className={styles.infoCard}>
        <h3>Campus Information</h3>

        <div className={styles.infoGrid}>
  <div>
    <span>Campus Code</span>
    <strong>{campus.code}</strong>
  </div>

  <div>
    <span>Campus Name</span>
    <strong>{campus.name}</strong>
  </div>

  <div>
    <span>Location</span>
    <strong>{campus.location || "Not provided"}</strong>
  </div>

  <div>
    <span>Status</span>
    <strong
      className={
        campus.isActive
          ? styles.activeStatus
          : styles.inactiveStatus
      }
    >
      {campus.isActive ? "Active" : "Inactive"}
    </strong>
  </div>

  <div>
    <span>Total Departments</span>
    <strong>{campus.departments?.length ?? 0}</strong>
  </div>

  <div className={styles.description}>
    <span>Description</span>
    <p>{campus.description || "No description provided."}</p>
  </div>
</div>
      </div>

      <div className={styles.departmentSection}>
        <h3>Campus Departments</h3>

        {!campus.departments?.length ? (
          <div className={styles.message}>
            No departments are registered under this campus.
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.departmentTable}>
              <thead>
                <tr>
                  <th>Department Code</th>
                  <th>Department Name</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {campus.departments.map((department) => (
                  <tr key={department.id}>
                    <td>{department.code}</td>
                    <td>{department.name}</td>
                    <td>
                      <span
                        className={
                          department.isActive
                            ? styles.activeStatus
                            : styles.inactiveStatus
                        }
                      >
                        {department.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default CampusDetails;
