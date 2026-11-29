
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { createDepartmentHead } from "../../../../services/dean/departmentHeadService.js";

import HeadCreationSuccess from "../../components/departmentHead/headCreationSuccess/HeadCreationSuccess.jsx";

import styles from "./CreateHead.module.css";

function CreateHead() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    employeeId: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdHead, setCreatedHead] = useState(null);
  const [createdEmployeeId, setCreatedEmployeeId] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    try {
      setLoading(true);

      const result = await createDepartmentHead(formData);

      setCreatedHead(result.data);
      setCreatedEmployeeId(formData.employeeId);

      setFormData({
        name: "",
        email: "",
        employeeId: "",
      });
    } catch (err) {
      setError(err.message || "Failed to create Department Head.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnother = () => {
    setCreatedHead(null);
    setCreatedEmployeeId("");
    setError("");
  };

  return (
    <div className={styles.createHeadPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Create Department Head</h1>
          <p>Create a new Department Head account.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate("/dean/department-heads")}
        >
          Back to Head List
        </button>
      </div>

      {createdHead ? (
        <HeadCreationSuccess
          createdHead={createdHead}
          employeeId={createdEmployeeId}
          onAssign={() =>
            navigate("/dean/department-heads/assign")
          }
          onCreateAnother={handleCreateAnother}
        />
      ) : (
        <div className={styles.formCard}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formHeader}>
              <h2>Personal Information</h2>
              <p>Enter the employee details below.</p>
            </div>

            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter university email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="employeeId">Employee ID</label>
              <input
                id="employeeId"
                name="employeeId"
                type="text"
                placeholder="Enter employee ID"
                value={formData.employeeId}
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
                disabled={loading}
              >
                {loading ? "Creating..." : "Create Head"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default CreateHead;
