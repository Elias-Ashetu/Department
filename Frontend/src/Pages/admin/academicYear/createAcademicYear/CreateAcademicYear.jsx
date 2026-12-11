
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { createAcademicYear } from "../../../../services/admin/academicYearService.js";

import AcademicYearForm from "../../components/academicYears/academicYearForm/AcademicYearForm.jsx";

import styles from "./CreateAcademicYear.module.css";

function CreateAcademicYear() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ============================================
  // CREATE ACADEMIC YEAR
  // ============================================

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError("");

      await createAcademicYear(formData);

      navigate("/admin/academic-years", {
        state: {
          successMessage: "Academic year created successfully.",
        },
      });
    } catch (error) {
      setError(
        error.message || "Failed to create academic year."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.createPage}>
      <AcademicYearForm
        onSubmit={handleSubmit}
        loading={loading}
        error={error}
        onCancel={() => navigate("/admin/academic-years")}
      />
    </div>
  );
}

export default CreateAcademicYear;
