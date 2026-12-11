
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  User,
  Mail,
  AtSign,
  IdCard,
  Phone,
  BriefcaseBusiness,
  Building2,
  AlertCircle,
  Save,
  LoaderCircle,
  Pencil,
} from "lucide-react";

import {
  getUserById,
  updateUser,
} from "../../../../services/admin/userService.js";

import { ROLES } from "../../../../roles/roles.js";

import styles from "./EditUser.module.css";

const MANAGEABLE_ROLES = [
  ROLES.DEAN,
  ROLES.COORDINATOR,
  ROLES.DEPARTMENT_HEAD,
  ROLES.SCIENTIFIC_DIRECTOR,
];

const fields = [
  { field: "name", label: "Full Name", type: "text", icon: User, required: true },
  { field: "email", label: "Email Address", type: "email", icon: Mail, required: true },
  { field: "username", label: "Username", type: "text", icon: AtSign, required: true },
  { field: "employeeId", label: "Employee ID", type: "text", icon: IdCard },
  { field: "phone", label: "Phone", type: "text", icon: Phone },
  { field: "jobTitle", label: "Job Title", type: "text", icon: BriefcaseBusiness },
  { field: "office", label: "Office", type: "text", icon: Building2 },
];

function formatRole(role) {
  const roleNames = {
    [ROLES.ADMIN]: "Admin",
    [ROLES.DEAN]: "Dean",
    [ROLES.COORDINATOR]: "Coordinator",
    [ROLES.DEPARTMENT_HEAD]: "Department Head",
    [ROLES.SCIENTIFIC_DIRECTOR]: "Scientific Directorate",
  };

  return roleNames[role] || role || "-";
}

function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    employeeId: "",
    phone: "",
    jobTitle: "",
    office: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getUserById(id);
      const details = result.data;

      if (!details) {
        throw new Error("User information was not found.");
      }

      if (!MANAGEABLE_ROLES.includes(details.role)) {
        throw new Error("You are not allowed to update this user.");
      }

      const profile = details.employeeProfile || {};

      setUser(details);

      setForm({
        name: details.name || "",
        email: details.email || "",
        username: details.username || "",
        employeeId: profile.employeeId || "",
        phone: profile.phone || "",
        jobTitle: profile.jobTitle || "",
        office: profile.office || "",
      });
    } catch (err) {
      console.error("Unable to fetch user:", err);
      setError(err.message || "Unable to load user details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user || !MANAGEABLE_ROLES.includes(user.role)) {
      setError("You are not allowed to update this user.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await updateUser(id, form);

      navigate(`/admin/users/${id}`, {
        replace: true,
        state: {
          successMessage: "User information updated successfully.",
        },
      });
    } catch (err) {
      console.error("Update user error:", err);

      setError(err.message || "Unable to update user.");
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    navigate(`/admin/users/${id}`);
  };

  if (loading) {
    return (
      <div className={styles.stateContainer}>
        <LoaderCircle size={28} className={styles.spinner} />
        <p>Loading user information...</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className={styles.stateContainer}>
        <AlertCircle size={28} />
        <h2>Unable to Load User</h2>
        <p>{error}</p>

        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back to User Details
        </button>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* PAGE HEADER */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Edit User</h1>
            <p>
              Update the account and employee information for{" "}
              <strong>{user.name}</strong>.
            </p>
          </div>

          <button
            type="button"
            className={styles.backButton}
            onClick={handleBack}
            disabled={saving}
          >
            <ArrowLeft size={17} />
            Back to Details
          </button>
        </div>

        {/* FORM CARD */}
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <div className={styles.headerIcon}>
              <Pencil size={20} />
            </div>

            <div>
              <h2>Update User Information</h2>
              <p>
                Account role: <strong>{formatRole(user.role)}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              {fields.map(({ field, label, type, icon: Icon, required }) => (
                <div className={styles.formGroup} key={field}>
                  <label htmlFor={`edit-${field}`}>
                    <Icon size={16} />
                    {label}
                    {required && <span className={styles.required}>*</span>}
                  </label>

                  <input
                    id={`edit-${field}`}
                    type={type}
                    value={form[field]}
                    onChange={(e) =>
                      updateField(field, e.target.value)
                    }
                    required={required}
                    disabled={saving}
                  />
                </div>
              ))}
            </div>

            {error && (
              <div className={styles.error} role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleBack}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={styles.saveButton}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className={styles.spinner}
                    />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditUser;
