
import { useEffect, useState } from "react";
import styles from "./SchoolForm.module.css";

const initialFormData = {
  code: "",
  name: "",
  description: "",
  vision: "",
  mission: "",
  objectives: "",
  isActive: true,
};

function SchoolForm({ initialData, onSubmit, onCancel }) {
  const [formData, setFormData] = useState(initialFormData);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isEditMode = Boolean(initialData);

  // Populate form when editing
  useEffect(() => {
    if (initialData) {
      setFormData({
        code: initialData.code || "",
        name: initialData.name || "",
        description: initialData.description || "",
        vision: initialData.vision || "",
        mission: initialData.mission || "",
        objectives: initialData.objectives || "",
        isActive: initialData.isActive ?? true,
      });
    } else {
      setFormData(initialFormData);
    }

    setErrors({});
    setErrorMessage("");
  }, [initialData]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setErrorMessage("");
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.code.trim()) {
      newErrors.code = "School code is required.";
    } else if (formData.code.trim().length < 2) {
      newErrors.code = "School code must be at least 2 characters.";
    }

    if (!formData.name.trim()) {
      newErrors.name = "School name is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      await onSubmit({
        ...formData,
        code: formData.code.trim(),
        name: formData.name.trim(),
      });
    } catch (error) {
      setErrorMessage(
        error.message || "Failed to save school."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.schoolForm} onSubmit={handleSubmit}>
      <div className={styles.formHeader}>
        <h2>{isEditMode ? "Edit School" : "Create New School"}</h2>
        <p>
          {isEditMode
            ? "Update the school information below."
            : "Enter the school information below."}
        </p>
      </div>

      {errorMessage && (
        <div className={styles.errorMessage} role="alert">
          {errorMessage}
        </div>
      )}

      {/* Basic Information */}
      <div className={styles.formSection}>
        <h3>Basic Information</h3>

        <div className={styles.formGroup}>
          <label htmlFor="code">School Code *</label>
          <input
            type="text"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="e.g. SCS"
          />
          {errors.code && (
            <span className={styles.fieldError}>
              {errors.code}
            </span>
          )}
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="name">School Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter school name"
          />
          {errors.name && (
            <span className={styles.fieldError}>
              {errors.name}
            </span>
          )}
        </div>
      </div>

      {/* Additional Information */}
      <div className={styles.formSection}>
        <h3>Additional Information</h3>

        {["description", "vision", "mission", "objectives"].map(
          (field) => (
            <div className={styles.formGroup} key={field}>
              <label htmlFor={field}>
                {field.charAt(0).toUpperCase() + field.slice(1)}
              </label>

              <textarea
                id={field}
                name={field}
                value={formData[field]}
                onChange={handleChange}
                placeholder={`Enter school ${field}`}
                rows={3}
              />
            </div>
          )
        )}
      </div>

      {/* School Status */}
      <div className={styles.statusGroup}>
        <label htmlFor="isActive">School Status</label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
          />
          Active
        </label>
      </div>

      {/* Form Actions */}
      <div className={styles.formActions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={loading}
        >
          {loading
            ? isEditMode
              ? "Updating..."
              : "Creating..."
            : isEditMode
              ? "Update School"
              : "Create School"}
        </button>
      </div>
    </form>
  );
}

export default SchoolForm;
