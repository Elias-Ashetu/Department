
import React, { useState } from "react";
import styles from "./GpaFileUpload.module.css";

const semesters = [
  { value: "FIRST_SEMESTER", label: "First Semester" },
  { value: "SECOND_SEMESTER", label: "Second Semester" },
];

export default function GpaFileUpload({
  academicYears = [],
  onUpload,
  uploading = false,
}) {
  const [file, setFile] = useState(null);
  const [academicYearId, setAcademicYearId] = useState("");
  const [semester, setSemester] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["csv", "xlsx"].includes(extension)) {
      setError("Only CSV and XLSX files are supported.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      setFile(null);
      return;
    }

    setError("");
    setFile(selectedFile);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (uploading) return;

    setError("");

    if (!academicYearId) {
      setError("Please select an academic year.");
      return;
    }

    if (!semester) {
      setError("Please select a semester.");
      return;
    }

    if (!file) {
      setError("Please select a GPA file.");
      return;
    }

    if (typeof onUpload !== "function") {
      setError("Upload handler is not configured.");
      return;
    }

    try {
      await onUpload(file, academicYearId, semester);

      setFile(null);
      setAcademicYearId("");
      setSemester("");

      const fileInput = document.getElementById("gpaFile");
      if (fileInput) fileInput.value = "";
    } catch (err) {
      setError(err.message || "Failed to upload GPA file.");
    }
  };

  return (
    <section className={styles.uploadCard}>
      <div className={styles.sectionHeading}>
        <h2>Bulk GPA upload</h2>
        <p>Upload semester GPA records for multiple students.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label htmlFor="academicYear">Academic year</label>

            <select
              id="academicYear"
              value={academicYearId}
              onChange={(event) => setAcademicYearId(event.target.value)}
              disabled={uploading}
            >
              <option value="">Select academic year</option>

              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name || year.year || year.id}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="semester">Semester</label>

            <select
              id="semester"
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
              disabled={uploading}
            >
              <option value="">Select semester</option>

              {semesters.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.uploadArea}>
          <input
            id="gpaFile"
            type="file"
            accept=".csv,.xlsx"
            onChange={handleFileChange}
            disabled={uploading}
          />

          <label htmlFor="gpaFile" className={styles.fileLabel}>
            <span className={styles.uploadIcon}>↑</span>
            <strong>Select GPA file</strong>
            <span>CSV or XLSX · Maximum 10 MB</span>
          </label>

          {file && (
            <div className={styles.selectedFile}>
              <div>
                <strong>{file.name}</strong>
                <span>
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  const input = document.getElementById("gpaFile");
                  if (input) input.value = "";
                }}
                disabled={uploading}
                className={styles.removeButton}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {error && (
          <p className={styles.errorMessage} role="alert">
            {error}
          </p>
        )}

        <div className={styles.uploadFooter}>
          <button
            type="submit"
            className={styles.uploadButton}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload GPA file"}
          </button>
        </div>
      </form>
    </section>
  );
}
