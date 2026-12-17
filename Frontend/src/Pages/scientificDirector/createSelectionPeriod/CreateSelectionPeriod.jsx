
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Settings2,
  Clock,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  getAcademicYears,
} from "../../../services/admin/academicYearService";

import {
  createSelectionPeriod,
} from "../../../services/scientificDirector/selectionPeriodService";

import styles from "./CreateSelectionPeriod.module.css";

const initialFormData = {
  academicYearId: "",
  name: "",
  type: "REGULAR",
  description: "",

  preferenceStartDate: "",
  preferenceEndDate: "",

  latePreferenceStartDate: "",
  latePreferenceEndDate: "",

  reconsiderationStartDate: "",
  reconsiderationEndDate: "",

  maxPreferences: 3,
  maxPreferenceUpdates: 3,
  requiredGpaStage: "FIRST_COLLECTION",
};

const CreateSelectionPeriod = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormData);

  const [academicYears, setAcademicYears] = useState([]);
  const [loadingYears, setLoadingYears] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========================================
  // LOAD ACADEMIC YEARS
  // ========================================

  useEffect(() => {
    const fetchAcademicYears = async () => {
      try {
        setLoadingYears(true);
        setError("");

        const data = await getAcademicYears();

        setAcademicYears(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.message || "Unable to load academic years."
        );
      } finally {
        setLoadingYears(false);
      }
    };

    fetchAcademicYears();
  }, []);

  // ========================================
  // HANDLE INPUT CHANGES
  // ========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // ========================================
  // VALIDATION
  // ========================================

  const validateForm = () => {
  if (!formData.academicYearId) {
    return "Please select an academic year.";
  }

  if (!formData.name.trim()) {
    return "Selection period name is required.";
  }

  const dateFields = [
    ["preferenceStartDate", "preferenceEndDate", "Preference"],
    [
      "latePreferenceStartDate",
      "latePreferenceEndDate",
      "Late preference",
    ],
    [
      "reconsiderationStartDate",
      "reconsiderationEndDate",
      "Reconsideration",
    ],
  ];

  for (const [startField, endField, label] of dateFields) {
    if (!formData[startField] || !formData[endField]) {
      return `Both start and end dates are required for ${label}.`;
    }

    if (
      new Date(formData[startField]) >=
      new Date(formData[endField])
    ) {
      return `${label} end date must be after its start date.`;
    }
  }

  // Check chronological order between stages
  const preferenceEnd = new Date(formData.preferenceEndDate);
  const latePreferenceStart = new Date(
    formData.latePreferenceStartDate
  );

  const latePreferenceEnd = new Date(
    formData.latePreferenceEndDate
  );

  const reconsiderationStart = new Date(
    formData.reconsiderationStartDate
  );

  if (latePreferenceStart < preferenceEnd) {
    return "Late preference must start after the regular preference period ends.";
  }

  if (reconsiderationStart < latePreferenceEnd) {
    return "Reconsideration must start after the late preference period ends.";
  }

  if (
    Number(formData.maxPreferences) < 1 ||
    !Number.isInteger(Number(formData.maxPreferences))
  ) {
    return "Maximum preferences must be a positive whole number.";
  }

  if (
    Number(formData.maxPreferenceUpdates) < 0 ||
    !Number.isInteger(Number(formData.maxPreferenceUpdates))
  ) {
    return "Maximum preference updates must be zero or greater.";
  }

  if (!formData.requiredGpaStage.trim()) {
    return "Required GPA stage is required.";
  }

  return "";
};

  // ========================================
  // SUBMIT FORM
  // ========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        academicYearId: formData.academicYearId,
        name: formData.name.trim(),
        type: formData.type,
        description: formData.description.trim(),

        preferenceStartDate: new Date(
          formData.preferenceStartDate
        ).toISOString(),

        preferenceEndDate: new Date(
          formData.preferenceEndDate
        ).toISOString(),

        latePreferenceStartDate: new Date(
          formData.latePreferenceStartDate
        ).toISOString(),

        latePreferenceEndDate: new Date(
          formData.latePreferenceEndDate
        ).toISOString(),

        reconsiderationStartDate: new Date(
          formData.reconsiderationStartDate
        ).toISOString(),

        reconsiderationEndDate: new Date(
          formData.reconsiderationEndDate
        ).toISOString(),

        maxPreferences: Number(formData.maxPreferences),

        maxPreferenceUpdates: Number(
          formData.maxPreferenceUpdates
        ),

        requiredGpaStage: formData.requiredGpaStage.trim(),
      };

      await createSelectionPeriod(payload);

      setSuccess("Selection period created successfully.");

      navigate("/scientific-director/selection-periods", {
        replace: true,
        state: {
          success: "Selection period created successfully.",
        },
      });
    } catch (err) {
      setError(
        err.message || "Unable to create selection period."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // REUSABLE FIELD
  // ========================================

  const renderDateField = (label, name) => (
    <div className={styles.formGroup}>
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        type="datetime-local"
        name={name}
        value={formData[name]}
        onChange={handleChange}
        required
      />
    </div>
  );

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <Link
            to="/scientific-director/selection-periods"
            className={styles.backLink}
          >
            <ArrowLeft size={17} />
            Back to Selection Periods
          </Link>

          <h1>Create Selection Period</h1>

          <p>
            Configure a new student department selection period.
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* BASIC INFORMATION */}
        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <ClipboardList size={20} />
            </div>

            <div>
              <h2>Basic Information</h2>
              <p>
                Provide the selection period's general information.
              </p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="academicYearId">
                Academic Year <span>*</span>
              </label>

              <select
                id="academicYearId"
                name="academicYearId"
                value={formData.academicYearId}
                onChange={handleChange}
                required
                disabled={loadingYears}
              >
                <option value="">
                  {loadingYears
                    ? "Loading academic years..."
                    : "Select academic year"}
                </option>

                {academicYears.map((year) => (
                  <option key={year.id} value={year.id}>
                    {year.name}
                  </option>
                ))}
              </select>

              {!loadingYears && academicYears.length === 0 && (
                <small>
                  No academic years found. Create an academic year
                  before creating a selection period.
                </small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="name">
                Selection Period Name <span>*</span>
              </label>

              <input
                id="name"
                type="text"
                name="name"
                placeholder="e.g. Regular Student Selection"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="type">
                Selection Type <span>*</span>
              </label>

              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="REGULAR">Regular</option>
                <option value="ADDITIONAL">Additional</option>
                <option value="SPECIAL">Special</option>
              </select>
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label htmlFor="description">
                Description
              </label>

              <textarea
                id="description"
                name="description"
                rows="3"
                placeholder="Enter a short description of this selection period..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        {/* PREFERENCE SCHEDULE */}
        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <CalendarDays size={20} />
            </div>

            <div>
              <h2>Preference Schedule</h2>
              <p>
                Configure regular and late department preference
                submission periods.
              </p>
            </div>
          </div>

          <div className={styles.scheduleGroup}>
            <h3>Regular Preference Period</h3>

            <div className={styles.formGrid}>
              {renderDateField(
                "Start Date",
                "preferenceStartDate"
              )}

              {renderDateField(
                "End Date",
                "preferenceEndDate"
              )}
            </div>
          </div>

          <div className={styles.scheduleGroup}>
            <h3>Late Preference Period</h3>

            <div className={styles.formGrid}>
              {renderDateField(
                "Start Date",
                "latePreferenceStartDate"
              )}

              {renderDateField(
                "End Date",
                "latePreferenceEndDate"
              )}
            </div>
          </div>
        </section>

        {/* RECONSIDERATION SCHEDULE */}
        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <Clock size={20} />
            </div>

            <div>
              <h2>Reconsideration Schedule</h2>
              <p>
                Define when students can submit reconsideration
                requests.
              </p>
            </div>
          </div>

          <div className={styles.formGrid}>
            {renderDateField(
              "Reconsideration Start Date",
              "reconsiderationStartDate"
            )}

            {renderDateField(
              "Reconsideration End Date",
              "reconsiderationEndDate"
            )}
          </div>
        </section>

        {/* SELECTION RULES */}
        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <Settings2 size={20} />
            </div>

            <div>
              <h2>Selection Rules</h2>
              <p>
                Define the preference limits and required GPA stage.
              </p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="maxPreferences">
                Maximum Preferences <span>*</span>
              </label>

              <input
                id="maxPreferences"
                type="number"
                name="maxPreferences"
                min="1"
                value={formData.maxPreferences}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="maxPreferenceUpdates">
                Maximum Preference Updates <span>*</span>
              </label>

              <input
                id="maxPreferenceUpdates"
                type="number"
                name="maxPreferenceUpdates"
                min="0"
                value={formData.maxPreferenceUpdates}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="requiredGpaStage">
                Required GPA Stage <span>*</span>
              </label>

              <input
                id="requiredGpaStage"
                type="text"
                name="requiredGpaStage"
                value={formData.requiredGpaStage}
                onChange={handleChange}
                placeholder="e.g. FIRST_COLLECTION"
                required
              />

              <small>
                Confirm the accepted GPA stage values with your
                backend API documentation.
              </small>
            </div>
          </div>
        </section>

        {/* FORM ACTIONS */}
        <div className={styles.formActions}>
          <Link
            to="/scientific-director/selection-periods"
            className={styles.cancelButton}
          >
            Cancel
          </Link>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={
              submitting ||
              loadingYears ||
              academicYears.length === 0
            }
          >
            {submitting ? (
              <>
                <LoaderCircle className={styles.spinning} size={18} />
                Creating...
              </>
            ) : (
              "Create Selection Period"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateSelectionPeriod;
