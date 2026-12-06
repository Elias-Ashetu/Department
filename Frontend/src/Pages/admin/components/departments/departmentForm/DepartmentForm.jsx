
import { useState } from "react";

import BasicInformation from "../basicInformation/BasicInformation.jsx";
import AdditionalInformation from "../additionalInfo/AdditionalInformation.jsx";
import FormActions from "../formActions/FormActions.jsx";
import FormMessage from "../formMessage/FormMessage.jsx";

import { createDepartment } from "../../../../../services/admin/departmentService.js";

import styles from "./DepartmentForm.module.css";

// ============================================
// INITIAL FORM VALUES
// ============================================

const INITIAL_FORM_DATA = {
  code: "",
  name: "",
  campusId: "",
  schoolId: "",
  description: "",
  vision: "",
  mission: "",
  objectives: "",
};

export default function DepartmentForm({ onSuccess }) {
  // ============================================
  // FORM STATE
  // ============================================

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  // ============================================
  // SUBMISSION STATES
  // ============================================

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ============================================
  // HANDLE INPUT CHANGES
  // ============================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // ============================================
  // RESET FORM
  // ============================================

  const handleReset = () => {
    setFormData({ ...INITIAL_FORM_DATA });
    setError("");
    setSuccess("");
  };

  // ============================================
  // SUBMIT DEPARTMENT
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Validate required fields
    if (
      !formData.code.trim() ||
      !formData.name.trim() ||
      !formData.campusId ||
      !formData.schoolId
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);

      const departmentData = {
        code: formData.code.trim(),
        name: formData.name.trim(),
        campusId: formData.campusId,
        schoolId: formData.schoolId,
        description: formData.description.trim(),
        vision: formData.vision.trim(),
        mission: formData.mission.trim(),
        objectives: formData.objectives.trim(),
      };

      const result = await createDepartment(departmentData);

      setSuccess(
        result.message || "Department created successfully."
      );

      // Reset form after successful creation
      setFormData({ ...INITIAL_FORM_DATA });

      // Notify parent component
      if (onSuccess) {
        onSuccess(result);
      }

    } catch (err) {
      setError(
        err.message || "Unable to create department."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.formCard}>
      {/* Form heading */}
      <div className={styles.formHeader}>
        <h2>Create Department</h2>
        <p>
          Enter the department information below.
        </p>
      </div>

      {/* Success and error messages */}
      <FormMessage
        success={success}
        error={error}
      />

      {/* Department creation form */}
      <form onSubmit={handleSubmit}>
        {/* Basic department information */}
        <BasicInformation
          formData={formData}
          onChange={handleChange}
        />

        {/* Additional department information */}
        <AdditionalInformation
          formData={formData}
          onChange={handleChange}
        />

        {/* Form actions */}
        <FormActions
          onReset={handleReset}
          loading={loading}
        />
      </form>
    </div>
  );
}
