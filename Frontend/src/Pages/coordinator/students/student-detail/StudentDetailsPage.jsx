import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  User,
  GraduationCap,
  ShieldCheck,
  Mail,
  MapPin,
  CalendarDays,
  Hash,
  UserRound,
  Clock,
  AtSign,
  KeyRound,
  Copy,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getStudentById,
  getStudentTemporaryPassword,
} from "../../../../services/services";
import { updateStudentStatus } from "../../../../services/coordinator/coordinatorServices";
import "./StudentDetailsPage.css";


const StudentDetailsPage = () => {
  const { universityStudentId } = useParams();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [temporaryCredential, setTemporaryCredential] = useState(null);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const [statusLoading, setStatusLoading] = useState(false);
const [statusError, setStatusError] = useState("");
const [statusSuccess, setStatusSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchStudent = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentById(universityStudentId);

        if (isMounted) {
          setStudent(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load student details.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStudent();

    return () => {
      isMounted = false;
    };
  }, [universityStudentId]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    if (status === "ACTIVE") return "active";
    if (status === "INACTIVE") return "inactive";
    return "unknown";
  };

  const getStatus = (status) => {
    if(status === true) return "ACTIVE";
    if(status === false) return "INACTIVE"
    return "unknown";
  }

  if (loading) {
    return (
      <div className="student-details-page">
        <p>Loading student details...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="student-details-page">
        <Link to="/coordinator/students" className="student-back-link">
          <ArrowLeft size={18} />
          Back to Students
        </Link>

        <p className="student-details-error">{error || "Student not found."}</p>
      </div>
    );
  }

  const user = student.user || {};

  const handleGetTemporaryPassword = async () => {
  try {
    setPasswordLoading(true);
    setPasswordError("");
    setTemporaryCredential(null);
    setShowPassword(false);
    setCopied(false);
    console.log("id: ", student.user.id)

    const result = await getStudentTemporaryPassword(student.user.id);


    setTemporaryCredential(result);
  } catch (err) {
    setPasswordError(
      err.message || "Failed to retrieve temporary password."
    );
  } finally {
    setPasswordLoading(false);
  }
};

const handleCopyPassword = async () => {
  if (!temporaryCredential?.temporaryPassword) return;

  try {
    await navigator.clipboard.writeText(
      temporaryCredential.temporaryPassword
    );

    setCopied(true);
  } catch {
    setPasswordError("Unable to copy password. Please copy it manually.");
  }
};


const handleUpdateStatus = async () => {
  const currentStatus = student.user?.isActive;

  if (typeof currentStatus !== "boolean") {
    setStatusError("Account status is not available in the student data.");
    return;
  }

  const nextStatus = !currentStatus;

  const confirmed = window.confirm(
    nextStatus
      ? "Are you sure you want to activate this student account?"
      : "Are you sure you want to deactivate this student account? Existing sessions will be revoked."
  );

  if (!confirmed) return;

  try {
    setStatusLoading(true);
    setStatusError("");
    setStatusSuccess("");

    await updateStudentStatus(student.universityStudentId, nextStatus);

    // Refresh student details to get the latest account status.
    const updatedStudent = await getStudentById(universityStudentId);
    setStudent(updatedStudent);

    setStatusSuccess(
      nextStatus
        ? "Student account activated successfully."
        : "Student account deactivated successfully."
    );
  } catch (err) {
    setStatusError(
      err.message || "Failed to update student account status."
    );
  } finally {
    setStatusLoading(false);
  }
};

console.log("user: ", student.user)
  return (
    <div className="student-details-page">
      {/* Page Header */}
      <div className="student-details-header">
        <div className="student-details-heading">
          <Link to="/coordinator/students" className="student-back-link">
            <ArrowLeft size={18} />
            Back to Students
          </Link>

          <div>
            <h1>Student Details</h1>
            <p>
              View the student's personal, academic, and account information.
            </p>
          </div>
        </div>

        <Link
          to={`/coordinator/students/${encodeURIComponent(
            student.universityStudentId,
          )}/edit`}
          className="edit-student-btn"
        >
          <Pencil size={17} />
          Edit Student
        </Link>

        
      </div>

      {/* Student Profile */}
      <section className="student-profile-card">
        <div className="student-profile-avatar">
          <UserRound size={32} />
        </div>

        <div className="student-profile-info">
          <h2>{user.name || "N/A"}</h2>

          <div className="student-profile-meta">
            <span>
              <Hash size={15} />
              {student.universityStudentId || "N/A"}
            </span>

            <span>
              <CalendarDays size={15} />
              Enrollment Year: {student.enrollmentYear || "N/A"}
            </span>
          </div>
        </div>

        <span
          className={`student-details-status ${getStatusClass(
            getStatus(student.user.isActive)
          )}`}
        >
          {getStatus(student.user.isActive) || "UNKNOWN"}
        </span>
      </section>


{/* Temporary Password */}
<section className="student-details-section">
  <div className="student-section-heading">
    <div className="student-section-icon">
      <KeyRound size={20} />
    </div>

    <div>
      <h2>Temporary Password</h2>
      <p>
        Retrieve a valid pending temporary password for this student.
      </p>
    </div>
  </div>

  {!temporaryCredential ? (
    <div className="temporary-password-action">
      <button
        type="button"
        className="get-temporary-password-btn"
        onClick={handleGetTemporaryPassword}
        disabled={passwordLoading || !student.user?.id}
      >
        {passwordLoading ? (
          <>
            <LoaderCircle size={17} className="loading-spinner" />
            Retrieving...
          </>
        ) : (
          <>
            <KeyRound size={17} />
            Get Temporary Password
          </>
        )}
      </button>

      <p className="temporary-password-hint">
        This retrieves the student's valid pending credential.
      </p>
    </div>
  ) : (
    <div className="temporary-password-result">
      <div className="temporary-password-status">
        <span className="temporary-status-dot" />
        Credential: {temporaryCredential.credentialStatus}
      </div>

      <label>Temporary Password</label>

      <div className="temporary-password-input">
        <input
          type={showPassword ? "text" : "password"}
          value={temporaryCredential.temporaryPassword || ""}
          readOnly
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          title={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? "Hide" : "Show"}
        </button>

        <button
          type="button"
          onClick={handleCopyPassword}
          title="Copy password"
        >
          <Copy size={17} />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div className="temporary-password-expiry">
        <Clock size={15} />
        <span>
          Expires:{" "}
          {temporaryCredential.expiresAt
            ? new Date(temporaryCredential.expiresAt).toLocaleString()
            : "Not available"}
        </span>
      </div>
    </div>
  )}

  {passwordError && (
    <div className="temporary-password-error">
      <AlertCircle size={16} />
      {passwordError}
    </div>
  )}
</section>


      {/* Personal Information */}
      <section className="student-details-section">
        <div className="student-section-heading">
          <div className="student-section-icon">
            <User size={20} />
          </div>

          <div>
            <h2>Personal Information</h2>
            <p>Basic information about the student.</p>
          </div>
        </div>

        <div className="student-details-grid">
          <DetailItem label="Full Name" value={user.name} icon={UserRound} />

          <DetailItem
            label="University Student ID"
            value={student.universityStudentId}
            icon={Hash}
          />

          <DetailItem label="Gender" value={student.gender} icon={User} />

          <DetailItem
            label="Enrollment Year"
            value={student.enrollmentYear}
            icon={CalendarDays}
          />

          <DetailItem
            label="Region"
            value={student.region?.name}
            icon={MapPin}
          />

          <DetailItem
            label="Region Code"
            value={student.region?.code}
            icon={MapPin}
          />

          <DetailItem label="Email Address" value={user.email} icon={Mail} />

          <DetailItem
            label="Email Type"
            value={student.emailType}
            icon={AtSign}
          />
        </div>
      </section>

      {/* Academic Information */}
      <section className="student-details-section">
        <div className="student-section-heading">
          <div className="student-section-icon">
            <GraduationCap size={21} />
          </div>

          <div>
            <h2>Academic Information</h2>
            <p>Student academic records and GPA information.</p>
          </div>
        </div>

        <div className="student-academic-empty">
          <GraduationCap size={24} />
          <p>Academic GPA records are not available in this response.</p>
        </div>
      </section>

      {/* Account Information */}
      <section className="student-details-section">
        <div className="student-section-heading">
          <div className="student-section-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2>Account Information</h2>
            <p>Student login and account security information.</p>
          </div>
        </div>

        <div className="student-details-grid">
          <DetailItem label="Username" value={user.username} icon={UserRound} />

          <DetailItem label="Account Email" value={user.email} icon={Mail} />

          <DetailItem
            label="Account Status"
            value={student.studentStatus}
            icon={ShieldCheck}
          />

          <DetailItem
            label="Password Change Required"
            value={
              user.mustChangePassword === true
                ? "Yes"
                : user.mustChangePassword === false
                  ? "No"
                  : "N/A"
            }
            icon={KeyRound}
          />
        </div>
      </section>



{/* Student Account Status */}
<section className="student-details-section">
  <div className="student-section-heading">
    <div className="student-section-icon">
      <ShieldCheck size={20} />
    </div>

    <div>
      <h2>Student Account Status</h2>
      <p>Manage the student's access to the system.</p>
    </div>
  </div>

  <div className="student-account-status-content">
    <div className="student-account-status-info">
      <span className="student-account-status-label">
        Account Status
      </span>

      {typeof student.user?.isActive === "boolean" ? (
        <span
          className={`account-status-badge ${
            student.user.isActive ? "active" : "inactive"
          }`}
        >
          <span className="status-dot" />
          {student.user.isActive ? "Active" : "Inactive"}
        </span>
      ) : (
        <span className="account-status-badge unknown">
          Not available
        </span>
      )}
    </div>

    <button
      type="button"
      className={`account-status-btn ${
        student.user?.isActive ? "deactivate" : "activate"
      }`}
      onClick={handleUpdateStatus}
      disabled={
        statusLoading ||
        typeof student.user?.isActive !== "boolean"
      }
    >
      {statusLoading ? (
        <>
          <LoaderCircle size={17} className="loading-spinner" />
          Updating...
        </>
      ) : (
        <>
          <ShieldCheck size={17} />
          {student.user?.isActive
            ? "Deactivate Account"
            : "Activate Account"}
        </>
      )}
    </button>
  </div>

  {statusSuccess && (
    <div className="account-status-success">
      {statusSuccess}
    </div>
  )}

  {statusError && (
    <div className="account-status-error">
      <AlertCircle size={16} />
      {statusError}
    </div>
  )}

  {student.user?.isActive === false && (
    <p className="account-status-warning">
      This account is inactive. The student cannot log in until
      the account is activated again.
    </p>
  )}
</section>


      {/* Record Information */}
      <section className="student-details-section">
        <div className="student-section-heading">
          <div className="student-section-icon">
            <Clock size={21} />
          </div>

          <div>
            <h2>Record Information</h2>
            <p>Student record identification and dates.</p>
          </div>
        </div>

        <div className="student-details-grid">
          <DetailItem
            label="Student Record ID"
            value={student.id}
            icon={Hash}
          />

          <DetailItem
            label="Registration Date"
            value={formatDate(student.createdAt)}
            icon={CalendarDays}
          />

          <DetailItem
            label="Last Updated"
            value={formatDate(student.updatedAt)}
            icon={Clock}
          />
        </div>
      </section>
    </div>
  );
};

const DetailItem = ({ label, value, icon: Icon }) => {
  return (
    <div className="student-detail-item">
      <div className="student-detail-item-icon">
        <Icon size={17} />
      </div>

      <div className="student-detail-item-content">
        <span>{label}</span>
        <strong>
          {value !== null && value !== undefined && value !== ""
            ? value
            : "N/A"}
        </strong>
      </div>
    </div>
  );
};

export default StudentDetailsPage;
