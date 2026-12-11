
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  KeyRound,
  AlertTriangle,
  LoaderCircle,
  BriefcaseBusiness,
  LockKeyhole,
  Pencil,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  getUserById,
  resetUserPassword,
} from "../../../../services/admin/userService";

import styles from "./UserDetails.module.css";

const formatRole = (role) => {
  const roles = {
    ADMIN: "Administrator",
    DEAN: "Dean",
    COORDINATOR: "Coordinator",
    DEPARTMENT_HEAD: "Department Head",
    SCIENTIFIC_DIRECTOR: "Scientific Directorate",
  };

  return roles[role] || role || "-";
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleString();
};

function DetailItem({ label, value }) {
  return (
    <div className={styles.detailItem}>
      <label>{label}</label>
      <p>{value || "Not provided"}</p>
    </div>
  );
}

function StatusItem({ label, value }) {
  return (
    <div className={styles.statusItem}>
      <span>{label}</span>
      <span className={value ? styles.yesStatus : styles.noStatus}>
        {value ? "Yes" : "No"}
      </span>
    </div>
  );
}

function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState("");

  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getUserById(id);
        setUser(result.data);
      } catch (err) {
        setError(err.message || "Failed to load user details.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const handleResetPassword = async () => {
    try {
      setResetting(true);
      setResetError("");
      setShowConfirmation(false);

      const result = await resetUserPassword(id);

      const updatedUser = {
        ...user,
        mustChangePassword: true,
      };

      setUser(updatedUser);

      navigate(`/admin/users/${id}/password-reset`, {
        state: {
          account: updatedUser,
          temporaryPassword: result.temporaryPassword,
        },
      });
    } catch (err) {
      setResetError(err.message || "Failed to reset password.");
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.centerMessage}>
        <LoaderCircle size={30} className={styles.spinner} />
        <p>Loading user details...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className={styles.errorContainer}>
        <AlertTriangle size={24} />
        <h2>Unable to Load User</h2>
        <p>{error || "User not found."}</p>

        <button
          className={styles.resetButton}
          onClick={() => navigate("/admin/users")}
        >
          <ArrowLeft size={17} />
          Back to Users
        </button>
      </div>
    );
  }

  const profile = user.employeeProfile || {};

  const canEdit = user.role !== "ADMIN";
  const canResetPassword = user.role !== "ADMIN";

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <button
            className={styles.backButton}
            onClick={() => navigate("/admin/users")}
          >
            <ArrowLeft size={17} />
            Back to Users
          </button>

          {canEdit && (
            <button
              type="button"
              className={styles.editButton}
              onClick={() => navigate(`/admin/users/${id}/edit`)}
            >
              <Pencil size={17} />
              Edit User
            </button>
          )}
        </div>

        {/* UPDATE SUCCESS MESSAGE */}
        {successMessage && (
          <div className={styles.successMessage} role="status">
            <CheckCircle2 size={19} />

            <span>{successMessage}</span>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className={styles.profileHeader}>
          <div className={styles.iconWrapper}>
            <UserRound size={30} />
          </div>

          <div className={styles.profileInfo}>
            <h1>{user.name || "Unnamed User"}</h1>
            <p>{user.email || "No email available"}</p>

            <span className={styles.role}>
              {formatRole(user.role)}
            </span>
          </div>

          <span
            className={
              user.isActive
                ? styles.activeStatus
                : styles.inactiveStatus
            }
          >
            {user.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <UserRound size={19} />
            <h2>Personal Information</h2>
          </div>

          <div className={styles.threeColumnGrid}>
            <DetailItem label="Full Name" value={user.name} />
            <DetailItem label="Email Address" value={user.email} />
            <DetailItem label="Phone Number" value={profile.phone} />
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <ShieldCheck size={19} />
            <h2>Account Information</h2>
          </div>

          <div className={styles.detailsGrid}>
            <DetailItem label="Username" value={user.username} />
            <DetailItem label="Role" value={formatRole(user.role)} />
            <DetailItem
              label="Account Created"
              value={formatDate(user.createdAt)}
            />
            <DetailItem
              label="Last Updated"
              value={formatDate(user.updatedAt)}
            />
          </div>

          <div className={styles.statusGrid}>
            <StatusItem label="Account Active" value={user.isActive} />
            <StatusItem label="Email Verified" value={user.emailVerified} />
            <StatusItem
              label="Must Change Password"
              value={user.mustChangePassword}
            />
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <BriefcaseBusiness size={19} />
            <h2>Employment Information</h2>
          </div>

          <div className={styles.threeColumnGrid}>
            <DetailItem
              label="Employee ID"
              value={profile.employeeId}
            />
            <DetailItem label="Job Title" value={profile.jobTitle} />
            <DetailItem label="Office" value={profile.office} />
          </div>
        </section>

        {canResetPassword && (
          <section className={styles.resetSection}>
            <div className={styles.sectionHeader}>
              <LockKeyhole size={21} />

              <div>
                <h2>Password Management</h2>
                <p>
                  Reset this user's password and generate a new
                  temporary password.
                </p>
              </div>
            </div>

            {showConfirmation && (
              <div className={styles.confirmation}>
                <AlertTriangle size={20} />

                <div>
                  <h3>Confirm Password Reset</h3>

                  <p>
                    Are you sure you want to reset this user's
                    password? The existing password will no longer
                    work, and active sessions will be invalidated.
                  </p>

                  <div className={styles.confirmationActions}>
                    <button
                      className={styles.cancelButton}
                      onClick={() => setShowConfirmation(false)}
                      disabled={resetting}
                    >
                      Cancel
                    </button>

                    <button
                      className={styles.confirmButton}
                      onClick={handleResetPassword}
                      disabled={resetting}
                    >
                      {resetting ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className={styles.spinner}
                          />
                          Resetting...
                        </>
                      ) : (
                        "Confirm Reset"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!showConfirmation && (
              <button
                className={styles.resetButton}
                onClick={() => {
                  setResetError("");
                  setShowConfirmation(true);
                }}
              >
                <KeyRound size={17} />
                Reset Password
              </button>
            )}

            {resetError && (
              <div className={styles.errorMessage}>
                <AlertTriangle size={17} />
                <span>{resetError}</span>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default UserDetails;
