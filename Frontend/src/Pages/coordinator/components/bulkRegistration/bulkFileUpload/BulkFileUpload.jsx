
import React, { useRef, useState } from "react";
import styles from "./BulkFileUpload.module.css";

export default function BulkFileUpload({
  onUpload,
  uploading = false,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    setError("");
    setFile(null);

    if (!selectedFile) return;

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["csv", "xlsx"].includes(extension)) {
      setError("Please select a CSV or XLSX file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setError("");

    try {
      await onUpload(file);
    } catch (err) {
      setError(err.message || "File upload failed. Please try again.");
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openFilePicker = () => {
    if (!disabled && !uploading) {
      fileInputRef.current?.click();
    }
  };

  return (
    <section className={styles.uploadCard}>
      <div className={styles.sectionHeading}>
        <div>
          <h2>Upload student file</h2>
          <p>
            Upload a CSV or Excel file containing student registration data.
          </p>
        </div>
      </div>

      <div
        className={styles.uploadArea}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openFilePicker();
          }
        }}
        role="button"
        tabIndex={disabled || uploading ? -1 : 0}
        aria-disabled={disabled || uploading}
      >
        <div className={styles.uploadIcon}>↑</div>

        <h3>Select your student file</h3>

        <p>Click to browse CSV or XLSX files</p>

        <span>Maximum file size: 10 MB</span>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx"
          hidden
          onChange={handleFileChange}
          disabled={disabled || uploading}
        />
      </div>

      {file && (
        <div className={styles.selectedFile}>
          <div className={styles.fileInformation}>
            <strong>{file.name}</strong>
            <span>
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>

          <button
            type="button"
            className={styles.removeButton}
            onClick={handleRemoveFile}
            disabled={uploading || disabled}
          >
            Remove
          </button>
        </div>
      )}

      {error && (
        <p className={styles.errorMessage} role="alert">
          {error}
        </p>
      )}

      <div className={styles.uploadFooter}>
        <p>Supported formats: CSV, XLSX</p>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleUpload}
          disabled={!file || uploading || disabled}
        >
          {uploading ? "Uploading..." : "Upload and preview"}
        </button>
      </div>
    </section>
  );
}
