
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  UserRound,
  UserCheck,
} from "lucide-react";

import {
  getSchoolDeanById,
  getSchools,
  assignSchoolDean,
} from "../../../../services/admin/schoolService.js";

import styles from "./AssignSchoolDean.module.css";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const AssignSchoolDean = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dean, setDean] = useState(null);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    schoolId: "",
    assignmentType: "PRIMARY",
    startDate: getToday(),
  });

  const handleBack = () => {
    navigate(`/admin/school-deans/${id}`);
  };

  
const PageHeader = ({ subtitle }) => (
  <>
    <button
      type="button"
      onClick={() => navigate(`/admin/school-deans/${id}`)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 16px",
        marginBottom: "20px",
        background: "#ffffff",
        color: "#1f2937",
        border: "1px solid #d1d5db",
        borderRadius: "7px",
        fontSize: "14px",
        fontWeight: 600,
        cursor: "pointer",
        position: "relative",
        zIndex: 10,
        visibility: "visible",
        opacity: 1,
      }}
    >
      <ArrowLeft size={18} />
      Back to Dean Details
    </button>

    <div className={styles.header}>
      <div className={styles.headerTitle}>
        <h1>Assign School Dean</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  </>
);


  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [deanResponse, schoolResponse] = await Promise.all([
        getSchoolDeanById(id),
        getSchools({ page: 1, limit: 100, isActive: true }),
      ]);

      const deanData = deanResponse.data;
      const schoolData = schoolResponse.data || [];

      setDean(deanData);
      setSchools(schoolData);
    } catch (err) {
      setError(err.message || "Failed to load assignment information.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeAssignment = dean?.schoolDeanAssignments?.find(
    (assignment) => assignment.status === "ACTIVE"
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.schoolId || !formData.startDate) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await assignSchoolDean({
        schoolId: formData.schoolId,
        userId: dean.id,
        assignmentType: formData.assignmentType,
        startDate: new Date(
          `${formData.startDate}T00:00:00`
        ).toISOString(),
      });

      navigate(`/admin/school-deans/${dean.id}`, {
        state: {
          successMessage: "School dean assigned successfully.",
        },
      });
    } catch (err) {
      setError(err.message || "Failed to assign school dean.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <PageHeader subtitle="Loading dean information..." />

        <div className={styles.loading}>
          <LoaderCircle className={styles.spinner} size={30} />
          <p>Loading assignment information...</p>
        </div>
      </div>
    );
  }

  if (error && !dean) {
    return (
      <div className={styles.container}>
        <PageHeader subtitle="Unable to load dean information." />

        <div className={styles.errorState}>
          <AlertCircle size={32} />
          <h3>Unable to load information</h3>
          <p>{error}</p>

          <div className={styles.errorActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={fetchData}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!dean) {
    return (
      <div className={styles.container}>
        <PageHeader subtitle="Dean information is unavailable." />
        <p>Dean information could not be found.</p>
      </div>
    );
  }

  if (!dean.isActive) {
    return (
      <div className={styles.container}>
        <PageHeader subtitle="This dean cannot receive an assignment." />

        <div className={styles.errorState}>
          <AlertCircle size={32} />
          <h3>Inactive Dean Account</h3>
          <p>
            This dean account is inactive. Activate the account before
            assigning a school.
          </p>
        </div>
      </div>
    );
  }

  if (activeAssignment) {
    return (
      <div className={styles.container}>
        <PageHeader subtitle="This dean already has an active assignment." />

        <div className={styles.errorState}>
          <UserCheck size={32} />
          <h3>Active Assignment Exists</h3>
          <p>
            This dean is already assigned to{" "}
            <strong>{activeAssignment.school?.name || "a school"}</strong>.
          </p>
          <p>
            End the current assignment before creating another one.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <PageHeader subtitle="Assign this dean to a school." />

      <div className={styles.deanSummary}>
        <div className={styles.deanAvatar}>
          <UserRound size={25} />
        </div>

        <div className={styles.deanInformation}>
          <h3>{dean.name}</h3>
          <p>{dean.email}</p>
          <span>
            Employee ID: {dean.employeeProfile?.employeeId || "N/A"}
          </span>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formHeader}>
          <div>
            <h2>Assignment Information</h2>
            <p>Select the school and assignment start date.</p>
          </div>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className={styles.successMessage}>
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
        )}

        <div className={styles.formGroup}>
          <label htmlFor="schoolId">
            School <span>*</span>
          </label>

          <div className={styles.inputWrapper}>
            <Building2 size={18} />
            <select
              id="schoolId"
              name="schoolId"
              value={formData.schoolId}
              onChange={handleChange}
              required
            >
              <option value="">Select a school</option>

              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name} ({school.code})
                </option>
              ))}
            </select>
          </div>
          <small className={styles.fieldHint}>
            Only active schools are displayed.
          </small>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="assignmentType">
            Assignment Type <span>*</span>
          </label>

          <select
            id="assignmentType"
            name="assignmentType"
            value={formData.assignmentType}
            onChange={handleChange}
            required
          >
            <option value="PRIMARY">Primary</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="startDate">
            Start Date <span>*</span>
          </label>

          <div className={styles.inputWrapper}>
            <CalendarDays size={18} />
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={handleBack}
            disabled={submitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={submitting || schools.length === 0}
          >
            {submitting ? (
              <>
                <LoaderCircle size={18} className={styles.spinner} />
                Assigning...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Assign Dean
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignSchoolDean;
