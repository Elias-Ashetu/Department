
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getAcademicYearById,
  updateAcademicYear,
} from "../../../../services/admin/academicYearService.js";

import AcademicYearForm from "../../components/academicYears/academicYearForm/AcademicYearForm.jsx";

import styles from "./EditAcademicYear.module.css";

function EditAcademicYear() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [academicYear, setAcademicYear] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch the academic year information.
  useEffect(() => {
    const fetchAcademicYear = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAcademicYearById(id);

        if (data.status === "COMPLETED") {
          setError("Completed academic years cannot be edited.");
          return;
        }

        setAcademicYear(data);
      } catch (error) {
        setError(
          error.message || "Failed to retrieve academic year information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAcademicYear();
  }, [id]);

  // Update academic year information.
  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);
      setError("");

      await updateAcademicYear(id, formData);

      navigate(`/admin/academic-years/${id}`, {
        state: {
          successMessage: "Academic year updated successfully.",
        },
      });
    } catch (error) {
      setError(error.message || "Failed to update academic year.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(`/admin/academic-years/${id}`);
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.message}>
          Loading academic year information...
        </p>
      </div>
    );
  }

  if (error || !academicYear) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleCancel}
        >
          Back to Details
        </button>

        <div className={styles.errorMessage}>
          {error || "Academic year not found."}
        </div>
      </div>
    );
  }

  return (
    <AcademicYearForm
      initialData={academicYear}
      title="Edit Academic Year"
      description="Update the academic year information."
      submitLabel="Save Changes"
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      loading={submitting}
      error={error}
    />
  );
}

export default EditAcademicYear;
