
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  getDepartmentHeads,
  getDepartments,
  assignDepartmentHead,
} from "../../../../services/dean/departmentHeadService.js";

import styles from "./AssignHead.module.css";

// Initial form values
const initialFormData = {
  userId: "",
  departmentId: "",
  assignmentType: "PRIMARY",
  startDate: "",
};

function AssignHead() {
  const navigate = useNavigate();
  const location = useLocation();

  // Receive selected Department Head from HeadDetails
  const selectedUserId = location.state?.userId || "";

  const [departments, setDepartments] = useState([]);
  const [heads, setHeads] = useState([]);

  const [formData, setFormData] = useState({
    ...initialFormData,
    userId: selectedUserId,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Preserve the ID even after clearing the form
  const [assignedUserId, setAssignedUserId] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchFormData = async () => {
      try {
        setLoading(true);
        setError("");

        const [departmentResult, headResult] = await Promise.all([
          getDepartments(),
          getDepartmentHeads({ page: 1, limit: 100 }),
        ]);

        if (!isMounted) return;

        const departmentList = Array.isArray(departmentResult.data)
          ? departmentResult.data
          : Array.isArray(departmentResult.data?.data)
            ? departmentResult.data.data
            : [];

        const headList = Array.isArray(headResult.data?.data)
          ? headResult.data.data
          : [];

        const activeHeads = headList.filter(
          (head) => head.isActive === true
        );

        setDepartments(departmentList);
        setHeads(activeHeads);

        // Preselect the Department Head when available
        if (
          selectedUserId &&
          activeHeads.some((head) => head.id === selectedUserId)
        ) {
          setFormData((previous) => ({
            ...previous,
            userId: selectedUserId,
          }));
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load form data.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchFormData();

    return () => {
      isMounted = false;
    };
  }, [selectedUserId]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    // Preserve the selected user ID before clearing the form
    const userId = formData.userId;

    try {
      setSubmitting(true);

      const assignmentData = {
        userId: formData.userId,
        departmentId: formData.departmentId,
        assignmentType: formData.assignmentType,
        startDate: formData.startDate,
      };

      await assignDepartmentHead(assignmentData);

      // Save the assigned user's ID for View Details
      setAssignedUserId(userId);

      // Clear all form fields
      setFormData({ ...initialFormData });

      // Show success popup
      setShowSuccessModal(true);

    } catch (err) {
      setError(err.message || "Failed to assign Department Head.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <p className={styles.message}>
        Loading assignment form...
      </p>
    );
  }

  return (
    <div className={styles.assignHeadPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Assign Department Head</h1>
          <p>Assign a Department Head to a department.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/dean/department-heads")}
        >
          Back to Head List
        </button>
      </div>

      <div className={styles.formCard}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <h2>Assignment Information</h2>
            <p>Complete the information below.</p>
          </div>

          {error && (
            <div className={styles.errorMessage} role="alert">
              {error}
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="userId">Department Head</label>

            <select
              id="userId"
              name="userId"
              value={formData.userId}
              onChange={handleChange}
              required
            >
              <option value="">Select Department Head</option>

              {heads.map((head) => (
                <option key={head.id} value={head.id}>
                  {head.name} ({head.email})
                </option>
              ))}
            </select>

            {heads.length === 0 && (
              <small>
                No active Department Head accounts were returned.
              </small>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="departmentId">Department</label>

            <select
              id="departmentId"
              name="departmentId"
              value={formData.departmentId}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>

            {departments.length === 0 && (
              <small>No departments were returned.</small>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="assignmentType">Assignment Type</label>

            <select
              id="assignmentType"
              name="assignmentType"
              value={formData.assignmentType}
              onChange={handleChange}
              required
            >
              <option value="PRIMARY">Primary</option>
              <option value="ACTING">Acting</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="startDate">Start Date</label>

            <input
              id="startDate"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => navigate("/dean/department-heads")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={
                submitting ||
                heads.length === 0 ||
                departments.length === 0
              }
            >
              {submitting ? "Assigning..." : "Assign Head"}
            </button>
          </div>
        </form>
      </div>

      {/* Assignment Success Popup */}
      {showSuccessModal && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.successModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="success-title"
          >
            <div className={styles.successIcon}>
              <span>✓</span>
            </div>

            <h2 id="success-title">
              Assignment Successful!
            </h2>

            <p>
              The Department Head has been assigned successfully.
            </p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.viewDetailsButton}
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate(
                    `/dean/department-heads/${assignedUserId}`
                  );
                }}
              >
                View Details
              </button>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setShowSuccessModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AssignHead;
