import { useEffect, useState } from "react";

import BasicInformation from "../../../components/departments/basicInformation/BasicInformation.jsx";
import AdditionalInformation from "../../../components/departments/additionalInfo/AdditionalInformation.jsx";

import { updateDepartment } from "../../../../../services/admin/departmentService.js";

import styles from "./departmentEdit.module.css";

function DepartmentEdit({ department, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    campusId: "",
    schoolId: "",
    description: "",
    vision: "",
    mission: "",
    objectives: "",
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (department) {
      setFormData({
        name: department.name || "",
        code: department.code || "",
        campusId: department.campusId || "",
        schoolId: department.schoolId || "",
        description: department.description || "",
        vision: department.vision || "",
        mission: department.mission || "",
        objectives: department.objectives || "",
        isActive: department.isActive ?? true,
      });
    }
  }, [department]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const result = await updateDepartment(department.id, {
        name: formData.name,
        code: formData.code,
        campusId: formData.campusId,
        schoolId: formData.schoolId,
        isActive: formData.isActive,
      });

      onSuccess(result.data);
    } catch (err) {
      setError(err.message || "Failed to update department.");
    } finally {
      setLoading(false);
    }
  };

  if (!department) return null;

  return (
    <div className={styles.editCard}>
      <div className={styles.formHeader}>
        <h2>Edit Department</h2>
        <p>Update the department information below.</p>
      </div>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <BasicInformation
          formData={formData}
          onChange={handleChange}
        />

        {/* Additional Information */}
        <AdditionalInformation
          formData={formData}
          onChange={handleChange}
        />

        <section className={styles.statusSection}>
          <div>
            <h3>Department Status</h3>
            <p>Control whether this department is active.</p>
          </div>

          <select
            name="isActive"
            value={String(formData.isActive)}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                isActive: e.target.value === "true",
              }))
            }
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </section>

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
            {loading ? "Updating..." : "Update Department"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default DepartmentEdit;