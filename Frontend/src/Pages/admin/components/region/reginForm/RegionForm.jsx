
import { useEffect, useState } from "react";
import styles from "./RegionForm.module.css";

function RegionForm({ initialData, onSubmit, onCancel, saving }) {
  const isEditing = Boolean(initialData);

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    isDevelopingRegion: false,
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        code: initialData.code || "",
        isDevelopingRegion: Boolean(initialData.isDevelopingRegion),
      });
    } else {
      setFormData({
        name: "",
        code: "",
        isDevelopingRegion: false,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "isDevelopingRegion"
          ? value === "true"
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim() || !formData.code.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      isDevelopingRegion: formData.isDevelopingRegion,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Unable to save region.");
    }
  };

  return (
    <div className={styles.formContainer}>
      <div className={styles.formHeader}>
        <h2>{isEditing ? "Edit Region" : "Create Region"}</h2>
        <p>
          {isEditing
            ? "Update the region information."
            : "Enter the information to register a new region."}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.formGroup}>
          <label htmlFor="name">
            Region Name <span>*</span>
          </label>

          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter region name"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="code">
            Region Code <span>*</span>
          </label>

          <input
            type="text"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="Enter region code"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="isDevelopingRegion">
            Developing Region
          </label>

          <select
            id="isDevelopingRegion"
            name="isDevelopingRegion"
            value={String(formData.isDevelopingRegion)}
            onChange={handleChange}
          >
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </div>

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
                ? "Update Region"
                : "Create Region"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RegionForm;
