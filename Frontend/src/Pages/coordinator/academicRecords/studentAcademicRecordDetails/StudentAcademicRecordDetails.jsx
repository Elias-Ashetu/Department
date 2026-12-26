
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import styles from "./StudentAcademicRecordDetails.module.css";

import {
  getStudentAcademicRecordById,
  updateStudentAcademicRecord,
  getAcademicRecordCorrections,
} from "../../../../services/coordinator/studentAcademicResultsService";

// Format semester
const formatSemester = (semester) => {
  if (semester === "FIRST_SEMESTER") return "First Semester";
  if (semester === "SECOND_SEMESTER") return "Second Semester";
  return semester || "—";
};

// Read student name from the actual API response
const getStudentName = (record) => {
  return (
    record?.student?.user?.name ||
    record?.student?.fullName ||
    record?.student?.name ||
    "—"
  );
};

// Read university student ID
const getStudentId = (record) => {
  return (
    record?.student?.universityStudentId ||
    record?.universityStudentId ||
    "—"
  );
};

// Read academic year
const getAcademicYear = (record) => {
  return (
    record?.academicYear?.name ||
    "—"
  );
};

// Read recorder name
const getRecorderName = (record) => {
  return (
    record?.recorder?.name ||
    "—"
  );
};

const StudentAcademicRecordDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [record, setRecord] = useState(null);
  const [corrections, setCorrections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [correctionError, setCorrectionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showCorrectionForm, setShowCorrectionForm] = useState(
    searchParams.get("edit") === "true"
  );

  const [semesterGPA, setSemesterGPA] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  // Load academic record and correction history
  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [recordResult, correctionResult] = await Promise.all([
        getStudentAcademicRecordById(id),
        getAcademicRecordCorrections(id),
      ]);

      const recordData = recordResult?.data || {};

      setRecord(recordData);

      setCorrections(
        Array.isArray(correctionResult?.data)
          ? correctionResult.data
          : []
      );

      setSemesterGPA(
        String(recordData.semesterGPA ?? "")
      );
    } catch (err) {
      setError(
        err.message || "Failed to load academic record details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  // Submit GPA correction
  const handleCorrection = async (event) => {
    event.preventDefault();

    setCorrectionError("");
    setSuccessMessage("");

    const newGPA = Number(semesterGPA);

    if (
      !Number.isFinite(newGPA) ||
      newGPA < 0 ||
      newGPA > 4
    ) {
      setCorrectionError(
        "Enter a valid GPA between 0 and 4."
      );
      return;
    }

    if (!reason.trim()) {
      setCorrectionError(
        "Please provide a correction reason."
      );
      return;
    }

    if (newGPA === Number(record?.semesterGPA)) {
      setCorrectionError(
        "The new GPA must be different from the existing GPA."
      );
      return;
    }

    try {
      setSaving(true);

      await updateStudentAcademicRecord(id, {
        semesterGPA: newGPA,
        reason: reason.trim(),
      });

      setSuccessMessage(
        "Academic record corrected successfully."
      );

      setReason("");
      setShowCorrectionForm(false);

      await loadDetails();
    } catch (err) {
      setCorrectionError(
        err.message || "Failed to correct academic record."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className={styles.stateMessage}>
        Loading academic record...
      </div>
    );
  }

  // Error state
  if (error || !record) {
    return (
      <div className={styles.page}>
        <div className={styles.errorMessage}>
          {error || "Academic record not found."}
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.header}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate(-1)}
          >
            ← Back to Academic Results
          </button>

          <h1>Academic Record Details</h1>

          <p>
            View and manage the student's semester GPA record.
          </p>
        </div>

        {!showCorrectionForm && (
          <button
            type="button"
            className={styles.correctButton}
            onClick={() => setShowCorrectionForm(true)}
          >
            Correct GPA
          </button>
        )}
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className={styles.successMessage}>
          {successMessage}
        </div>
      )}

      {/* Student Information */}
      <section className={styles.card}>
        <h2>Student Information</h2>

        <div className={styles.detailsGrid}>
          <div>
            <span>Student Name</span>
            <strong>{getStudentName(record)}</strong>
          </div>

          <div>
            <span>University Student ID</span>
            <strong>{getStudentId(record)}</strong>
          </div>

          <div>
            <span>Gender</span>
            <strong>
              {record.student?.gender || "—"}
            </strong>
          </div>

          <div>
            <span>Enrollment Year</span>
            <strong>
              {record.student?.enrollmentYear ?? "—"}
            </strong>
          </div>

          <div>
            <span>Academic Year</span>
            <strong>{getAcademicYear(record)}</strong>
          </div>

          <div>
            <span>Semester</span>
            <strong>{formatSemester(record.semester)}</strong>
          </div>

          <div>
            <span>Semester GPA</span>
            <strong className={styles.gpaValue}>
              {record.semesterGPA ?? "—"}
            </strong>
          </div>

          <div>
            <span>Recorded By</span>
            <strong>{getRecorderName(record)}</strong>
          </div>

          <div>
            <span>Recorded At</span>
            <strong>
              {record.recordedAt
                ? new Date(record.recordedAt).toLocaleString()
                : "—"}
            </strong>
          </div>

          <div>
            <span>Last Updated</span>
            <strong>
              {record.updatedAt
                ? new Date(record.updatedAt).toLocaleString()
                : "—"}
            </strong>
          </div>

          <div>
            <span>Record ID</span>
            <strong>{record.id || record._id || id}</strong>
          </div>
        </div>
      </section>

      {/* GPA Correction Form */}
      {showCorrectionForm && (
        <section className={styles.card}>
          <h2>Correct Semester GPA</h2>

          <form onSubmit={handleCorrection}>
            <div className={styles.formGroup}>
              <label htmlFor="semesterGPA">
                New Semester GPA
              </label>

              <input
                id="semesterGPA"
                type="number"
                min="0"
                max="4"
                step="0.01"
                value={semesterGPA}
                onChange={(event) =>
                  setSemesterGPA(event.target.value)
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="correctionReason">
                Correction Reason
              </label>

              <textarea
                id="correctionReason"
                rows="4"
                value={reason}
                onChange={(event) =>
                  setReason(event.target.value)
                }
                placeholder="Explain why this GPA is being corrected..."
                required
              />
            </div>

            {correctionError && (
              <div className={styles.errorMessage}>
                {correctionError}
              </div>
            )}

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => {
                  setShowCorrectionForm(false);
                  setCorrectionError("");
                  setReason("");
                  setSemesterGPA(
                    String(record.semesterGPA ?? "")
                  );
                }}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={styles.correctButton}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Correction"}
              </button>
            </div>
          </form>
        </section>
      )}

     {/* Correction History */}
<section className={styles.card}>
  <h2>Correction History</h2>

  {corrections.length === 0 ? (
    <div className={styles.emptyMessage}>
      No GPA corrections have been recorded.
    </div>
  ) : (
    <div className={styles.historyList}>
      {corrections.map((correction, index) => (
        <div
          className={styles.historyItem}
          key={correction.id || correction._id || index}
        >
          <div className={styles.historyHeader}>
            <strong>
              {correction.oldGPA ?? "—"} →{" "}
              {correction.newGPA ?? "—"}
            </strong>

            <span>
              {correction.correctedAt
                ? new Date(
                    correction.correctedAt
                  ).toLocaleString()
                : "—"}
            </span>
          </div>

          <p>
            {correction.reason || "No reason provided."}
          </p>

          <small>
            Corrected by:{" "}
            {correction.corrector?.name || "—"}
          </small>
        </div>
      ))}
    </div>
  )}
</section>
    </div>
  );
};

export default StudentAcademicRecordDetails;
