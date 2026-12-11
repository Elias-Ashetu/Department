
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "./AcademicYearForm.module.css";

function AcademicYearForm({
  onSubmit,
  loading,
  error,
  initialData = null,
  title = "Create Academic Year",
  description = "Add a new academic year to the university system.",
  submitLabel = "Create Academic Year",
  onCancel,
}) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
  });

  const [validationError, setValidationError] = useState("");

  // Populate the form when editing an existing academic year.
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        startDate: initialData.startDate
          ? String(initialData.startDate).slice(0, 10)
          : "",
        endDate: initialData.endDate
          ? String(initialData.endDate).slice(0, 10)
          : "",
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      navigate("/admin/academic-years");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.startDate >= formData.endDate) {
      setValidationError("End date must be after the start date.");
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className={styles.formPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={handleCancel}
        >
          Back to Academic Years
        </button>
      </div>

      <div className={styles.formCard}>
        <div className={styles.formHeader}>
          <h2>Academic Year Information</h2>
          <p>Provide the academic year name and date range.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Academic Year</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="e.g. 2026/2027"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="startDate">Start Date</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="endDate">End Date</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                min={formData.startDate || undefined}
                required
                disabled={loading}
              />
            </div>
          </div>

          {(validationError || error) && (
            <div className={styles.errorMessage}>
              {validationError || error}
            </div>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Saving..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AcademicYearForm;
