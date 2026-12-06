
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getDepartmentHeadById } from "../../../../../services/admin/departmentHeadService.js";

import styles from "./HeadDetails.module.css";

function HeadDetails() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getDepartmentHeadById(userId);

        if (!isMounted) return;

        // The API returns a Department Head user object.
        const userData = result.data;

        if (!userData || !userData.id) {
          throw new Error("Invalid Department Head response.");
        }

        setUser(userData);

        // Assignments are nested inside the user object.
        setAssignments(
          Array.isArray(userData.departmentHeadAssignments)
            ? userData.departmentHeadAssignments
            : []
        );
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.message || "Failed to load Department Head details."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const handleAssign = () => {
    navigate("/admin/departments/heads/assign", {
      state: {
        userId: user.id,
        user,
      },
    });
  };

  if (loading) {
    return (
      <div className={styles.message}>
        Loading Department Head details...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className={styles.detailsPage}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/admin/departments")}
        >
          Back to Department Management
        </button>

        <div className={styles.errorMessage}>
          {error || "Department Head not found."}
        </div>
      </div>
    );
  }

  const activeAssignment = assignments.find(
    (item) => item.status === "ACTIVE"
  );

  const isCurrentlyAssigned = Boolean(activeAssignment);

  const assignmentStatus = activeAssignment
    ? "ACTIVE"
    : assignments[0]?.status || "NOT ASSIGNED";

  const getStatusClass = (status) => {
    if (status === "ACTIVE") return styles.active;
    if (status === "ENDED") return styles.ended;
    if (status === "INACTIVE") return styles.inactive;

    return styles.notAssigned;
  };

  return (
    <div className={styles.detailsPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Department Head Details</h1>
          <p>View Department Head and assignment information.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/admin/departments")}
        >
          Back to Department Management
        </button>
      </div>

      {/* Profile information */}
      <div className={styles.profileCard}>
        <div className={styles.avatar}>
          {user.name?.charAt(0)?.toUpperCase() || "H"}
        </div>

        <div className={styles.profileInfo}>
          <h2>{user.name || "Unknown Department Head"}</h2>
          <p>{user.email || "No email available"}</p>

          <div className={styles.profileBadges}>
            <span
              className={`${styles.statusBadge} ${
                user.isActive ? styles.active : styles.inactive
              }`}
            >
              {user.isActive ? "Account Active" : "Account Inactive"}
            </span>

            <span
              className={`${styles.statusBadge} ${getStatusClass(
                assignmentStatus
              )}`}
            >
              {assignmentStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Personal information */}
      <section className={styles.detailsCard}>
        <h2>Personal Information</h2>

        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span>Full Name</span>
            <strong>{user.name || "Not available"}</strong>
          </div>

          <div className={styles.detailItem}>
            <span>Email Address</span>
            <strong>{user.email || "Not available"}</strong>
          </div>

          <div className={styles.detailItem}>
            <span>Username</span>
            <strong>{user.username || "Not available"}</strong>
          </div>

          <div className={styles.detailItem}>
            <span>Employee ID</span>
            <strong>
              {user.employeeProfile?.employeeId || "Not available"}
            </strong>
          </div>

          <div className={styles.detailItem}>
            <span>Account Status</span>
            <strong>
              {user.isActive ? "Active" : "Inactive"}
            </strong>
          </div>

          <div className={styles.detailItem}>
            <span>Account Created</span>
            <strong>{formatDate(user.createdAt)}</strong>
          </div>
        </div>
      </section>

      {/* Department assignments */}
      <section className={styles.detailsCard}>
        <h2>Department Assignment</h2>

        {assignments.length > 0 ? (
          <div className={styles.assignmentList}>
            {assignments.map((assignment) => (
              <div
                className={styles.assignmentCard}
                key={assignment.id}
              >
                <div className={styles.assignmentHeader}>
                  <h3>
                    {assignment.department?.name ||
                      "Department not available"}
                  </h3>

                  <span
                    className={`${styles.statusBadge} ${getStatusClass(
                      assignment.status
                    )}`}
                  >
                    {assignment.status || "UNKNOWN"}
                  </span>
                </div>

                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span>Assignment Type</span>
                    <strong>
                      {assignment.assignmentType || "Not available"}
                    </strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>Start Date</span>
                    <strong>{formatDate(assignment.startDate)}</strong>
                  </div>

                  <div className={styles.detailItem}>
                    <span>End Date</span>
                    <strong>{formatDate(assignment.endDate)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.unassignedMessage}>
            <h3>This Department Head is not assigned.</h3>

            <p>
              No department assignment is currently available for this user.
            </p>
          </div>
        )}

        {!isCurrentlyAssigned && user.isActive && (
          <div className={styles.assignmentActions}>
            <button
              type="button"
              className={styles.assignButton}
              onClick={handleAssign}
            >
              Assign Head
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default HeadDetails;
