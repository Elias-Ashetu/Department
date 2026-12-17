
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  LoaderCircle,
  Save,
  AlertCircle,
  GraduationCap,
  FileText,
} from "lucide-react";

import {
  getSelectionPeriodById,
  updateSelectionPeriod,
} from "../../../services/scientificDirector/selectionPeriodService";

import { getAcademicYears } from "../../../services/admin/academicYearService";

import styles from "./EditSelectionPeriod.module.css";

const INITIAL_FORM = {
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

const getResponseData = (result) =>
  result?.data?.data ?? result?.data ?? result;

const toDateTimeLocal = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
};

const toISOString = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};

const EditSelectionPeriod = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [periodStatus, setPeriodStatus] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [periodResult, yearsResult] = await Promise.all([
        getSelectionPeriodById(id),
        getAcademicYears(),
      ]);

      const period = getResponseData(periodResult);
      const years = getResponseData(yearsResult);

      if (!period?.id) {
        throw new Error("Selection period could not be found.");
      }

      if (!["DRAFT", "UPCOMING"].includes(period.status)) {
        navigate(`/scientific-director/selection-periods/${id}`, {
          replace: true,
          state: {
            message: "This selection period can no longer be edited.",
          },
        });
        return;
      }

      setPeriodStatus(period.status);
      setAcademicYears(Array.isArray(years) ? years : []);

      setFormData({
        academicYearId:
          period.academicYearId || period.academicYear?.id || "",
        name: period.name || "",
        type: period.type || "REGULAR",
        description: period.description || "",
        preferenceStartDate: toDateTimeLocal(
          period.preferenceStartDate
        ),
        preferenceEndDate: toDateTimeLocal(
          period.preferenceEndDate
        ),
        latePreferenceStartDate: toDateTimeLocal(
          period.latePreferenceStartDate
        ),
        latePreferenceEndDate: toDateTimeLocal(
          period.latePreferenceEndDate
        ),
        reconsiderationStartDate: toDateTimeLocal(
          period.reconsiderationStartDate
        ),
        reconsiderationEndDate: toDateTimeLocal(
          period.reconsiderationEndDate
        ),
        maxPreferences: period.maxPreferences ?? 3,
        maxPreferenceUpdates: period.maxPreferenceUpdates ?? 3,
        requiredGpaStage:
          period.requiredGpaStage || "FIRST_COLLECTION",
      });
    } catch (err) {
      setError(err.message || "Failed to load selection period.");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.academicYearId) {
      errors.academicYearId = "Please select an academic year.";
    }

    if (!formData.name.trim()) {
      errors.name = "Period name is required.";
    }

    if (!formData.preferenceStartDate) {
      errors.preferenceStartDate = "Preference start date is required.";
    }

    if (!formData.preferenceEndDate) {
      errors.preferenceEndDate = "Preference end date is required.";
    }

    if (
      formData.preferenceStartDate &&
      formData.preferenceEndDate &&
      new Date(formData.preferenceEndDate) <=
        new Date(formData.preferenceStartDate)
    ) {
      errors.preferenceEndDate =
        "Preference end must be after preference start.";
    }

    if (
      formData.latePreferenceStartDate &&
      formData.latePreferenceEndDate &&
      new Date(formData.latePreferenceEndDate) <=
        new Date(formData.latePreferenceStartDate)
    ) {
      errors.latePreferenceEndDate =
        "Late preference end must be after its start.";
    }

    if (
      formData.reconsiderationStartDate &&
      formData.reconsiderationEndDate &&
      new Date(formData.reconsiderationEndDate) <=
        new Date(formData.reconsiderationStartDate)
    ) {
      errors.reconsiderationEndDate =
        "Reconsideration end must be after its start.";
    }

    const maxPreferences = Number(formData.maxPreferences);
    const maxUpdates = Number(formData.maxPreferenceUpdates);

    if (!Number.isInteger(maxPreferences) || maxPreferences < 1) {
      errors.maxPreferences = "Enter a positive whole number.";
    }

    if (!Number.isInteger(maxUpdates) || maxUpdates < 0) {
      errors.maxPreferenceUpdates =
        "Enter zero or a positive whole number.";
    }

    if (!formData.requiredGpaStage.trim()) {
      errors.requiredGpaStage = "Required GPA stage is required.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      academicYearId: formData.academicYearId,
      name: formData.name.trim(),
      type: formData.type,
      description: formData.description.trim(),
      preferenceStartDate: toISOString(formData.preferenceStartDate),
      preferenceEndDate: toISOString(formData.preferenceEndDate),
      latePreferenceStartDate: toISOString(
        formData.latePreferenceStartDate
      ),
      latePreferenceEndDate: toISOString(
        formData.latePreferenceEndDate
      ),
      reconsiderationStartDate: toISOString(
        formData.reconsiderationStartDate
      ),
      reconsiderationEndDate: toISOString(
        formData.reconsiderationEndDate
      ),
      maxPreferences: Number(formData.maxPreferences),
      maxPreferenceUpdates: Number(formData.maxPreferenceUpdates),
      requiredGpaStage: formData.requiredGpaStage.trim(),
    };

    try {
      setSubmitting(true);
      setError("");

      await updateSelectionPeriod(id, payload);

      navigate(`/scientific-director/selection-periods/${id}`, {
        replace: true,
        state: { success: "Selection period updated successfully." },
      });
    } catch (err) {
      setError(
        err.message || "Failed to update selection period. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.stateContainer}>
        <LoaderCircle className={styles.spinner} size={30} />
        <p>Loading selection period...</p>
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div className={styles.stateContainer}>
        <AlertCircle size={30} />
        <h2>Unable to load selection period</h2>
        <p>{error}</p>
        <Link
          to={`/scientific-director/selection-periods/${id}`}
          className={styles.secondaryButton}
        >
          Return to Details
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link
          to={`/scientific-director/selection-periods/${id}`}
          className={styles.backLink}
        >
          <ArrowLeft size={17} />
          Back to Details
        </Link>

        <span className={styles.statusLabel}>
          Current status: {periodStatus}
        </span>
      </div>

      <div className={styles.pageHeader}>
        <div className={styles.headerIcon}>
          <CalendarDays size={23} />
        </div>

        <div>
          <h1>Edit Selection Period</h1>
          <p>
            Update the schedule, selection rules, and information for this
            selection period.
          </p>
        </div>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <GraduationCap size={19} />
            <div>
              <h2>Basic Information</h2>
              <p>General information about the selection period.</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="academicYearId">Academic Year *</label>
              <select
                id="academicYearId"
                name="academicYearId"
                value={formData.academicYearId}
                onChange={handleChange}
                className={
                  fieldErrors.academicYearId ? styles.invalid : ""
                }
              >
                <option value="">Select academic year</option>
                {academicYears.map((year) => (
                  <option key={year.id} value={year.id}>
                    {year.name}
                  </option>
                ))}
              </select>
              {fieldErrors.academicYearId && (
                <small>{fieldErrors.academicYearId}</small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="name">Period Name *</label>
              <input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Regular Student Selection"
                className={fieldErrors.name ? styles.invalid : ""}
              />
              {fieldErrors.name && <small>{fieldErrors.name}</small>}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="type">Period Type *</label>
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
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the purpose of this selection period..."
              />
            </div>
          </div>
        </section>

        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <CalendarDays size={19} />
            <div>
              <h2>Preference Schedule</h2>
              <p>Configure the student preference submission windows.</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <DateField
              label="Preference Start Date *"
              name="preferenceStartDate"
              value={formData.preferenceStartDate}
              onChange={handleChange}
              error={fieldErrors.preferenceStartDate}
              styles={styles}
            />

            <DateField
              label="Preference End Date *"
              name="preferenceEndDate"
              value={formData.preferenceEndDate}
              onChange={handleChange}
              error={fieldErrors.preferenceEndDate}
              styles={styles}
            />

            <DateField
              label="Late Preference Start"
              name="latePreferenceStartDate"
              value={formData.latePreferenceStartDate}
              onChange={handleChange}
              error={fieldErrors.latePreferenceStartDate}
              styles={styles}
            />

            <DateField
              label="Late Preference End"
              name="latePreferenceEndDate"
              value={formData.latePreferenceEndDate}
              onChange={handleChange}
              error={fieldErrors.latePreferenceEndDate}
              styles={styles}
            />
          </div>
        </section>

        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <CalendarDays size={19} />
            <div>
              <h2>Reconsideration Schedule</h2>
              <p>Configure the reconsideration period.</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <DateField
              label="Reconsideration Start"
              name="reconsiderationStartDate"
              value={formData.reconsiderationStartDate}
              onChange={handleChange}
              error={fieldErrors.reconsiderationStartDate}
              styles={styles}
            />

            <DateField
              label="Reconsideration End"
              name="reconsiderationEndDate"
              value={formData.reconsiderationEndDate}
              onChange={handleChange}
              error={fieldErrors.reconsiderationEndDate}
              styles={styles}
            />
          </div>
        </section>

        <section className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <FileText size={19} />
            <div>
              <h2>Selection Rules</h2>
              <p>Configure the rules applied to student preferences.</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="maxPreferences">
                Maximum Preferences *
              </label>
              <input
                id="maxPreferences"
                name="maxPreferences"
                type="number"
                min="1"
                step="1"
                value={formData.maxPreferences}
                onChange={handleChange}
                className={
                  fieldErrors.maxPreferences ? styles.invalid : ""
                }
              />
              {fieldErrors.maxPreferences && (
                <small>{fieldErrors.maxPreferences}</small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="maxPreferenceUpdates">
                Maximum Preference Updates *
              </label>
              <input
                id="maxPreferenceUpdates"
                name="maxPreferenceUpdates"
                type="number"
                min="0"
                step="1"
                value={formData.maxPreferenceUpdates}
                onChange={handleChange}
                className={
                  fieldErrors.maxPreferenceUpdates ? styles.invalid : ""
                }
              />
              {fieldErrors.maxPreferenceUpdates && (
                <small>{fieldErrors.maxPreferenceUpdates}</small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="requiredGpaStage">Required GPA Stage *</label>
              <input
                id="requiredGpaStage"
                name="requiredGpaStage"
                value={formData.requiredGpaStage}
                onChange={handleChange}
                placeholder="FIRST_COLLECTION"
                className={
                  fieldErrors.requiredGpaStage ? styles.invalid : ""
                }
              />
              {fieldErrors.requiredGpaStage && (
                <small>{fieldErrors.requiredGpaStage}</small>
              )}
            </div>
          </div>
        </section>

        <div className={styles.formFooter}>
          <Link
            to={`/scientific-director/selection-periods/${id}`}
            className={styles.secondaryButton}
          >
            Cancel
          </Link>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={submitting}
          >
            {submitting ? (
              <LoaderCircle size={17} className={styles.spinner} />
            ) : (
              <Save size={17} />
            )}
            {submitting ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

const DateField = ({ label, name, value, onChange, error, styles }) => (
  <div className={styles.formGroup}>
    <label htmlFor={name}>{label}</label>
    <input
      id={name}
      name={name}
      type="datetime-local"
      value={value}
      onChange={onChange}
      className={error ? styles.invalid : ""}
    />
    {error && <small>{error}</small>}
  </div>
);

export default EditSelectionPeriod;
