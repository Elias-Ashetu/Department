
import { useEffect, useState } from "react";

import styles from "./CampusForm.module.css";

function CampusForm({
  onSubmit,
  onCancel,
  saving,
  initialData = null,
}) {
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    location: "",
    description: "",
    isActive: true,
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        code: initialData.code || "",
        name: initialData.name || "",
        location: initialData.location || "",
        description: initialData.description || "",
        isActive: initialData.isActive ?? true,
      });
    } else {
      setFormData({
        code: "",
        name: "",
        location: "",
        description: "",
        isActive: true,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.code.trim() || !formData.name.trim()) {
      setError("Please enter both campus code and campus name.");
      return;
    }

    const payload = {
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      location: formData.location.trim(),
      description: formData.description.trim(),
    };

    // Include status only when editing an existing campus.
    if (initialData) {
      payload.isActive = formData.isActive;
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Unable to save campus.");
    }
  };

  const isEditing = Boolean(initialData);

  return (
    <div className={styles.formContainer}>
      <h2>{isEditing ? "Edit Campus" : "Create New Campus"}</h2>

      <p className={styles.subtitle}>
        {isEditing
          ? "Update the campus information."
          : "Enter the information for the new university campus."}
      </p>

      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="code">Campus Code</label>
          <input
            id="code"
            name="code"
            type="text"
            placeholder="e.g. WU-NKM"
            value={formData.code}
            onChange={handleChange}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="name">Campus Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Nekemte Campus"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            type="text"
            placeholder="e.g. Nekemte, East Wollega Zone"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            placeholder="Enter campus description..."
            value={formData.description}
            onChange={handleChange}
            rows={4}
          />
        </div>

        {isEditing && (
          <div className={styles.formGroup}>
            <label htmlFor="isActive">Campus Status</label>
            <select
              id="isActive"
              name="isActive"
              value={String(formData.isActive)}
              onChange={handleChange}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        )}

        {error && (
          <p className={styles.errorMessage}>{error}</p>
        )}

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : isEditing
                ? "Update Campus"
                : "Create Campus"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CampusForm;
