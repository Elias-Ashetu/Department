
import {
  X,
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

import styles from "./EditUserModal.module.css";

const fields = [
  { field: "name", label: "Full Name", type: "text", icon: User },
  { field: "email", label: "Email Address", type: "email", icon: Mail },
  { field: "username", label: "Username", type: "text", icon: AtSign },
  { field: "employeeId", label: "Employee ID", type: "text", icon: IdCard },
  { field: "phone", label: "Phone", type: "text", icon: Phone },
  { field: "jobTitle", label: "Job Title", type: "text", icon: BriefcaseBusiness },
  { field: "office", label: "Office", type: "text", icon: Building2 },
];

export default function EditUserModal({
  user,
  form,
  setForm,
  onSubmit,
  onClose,
  loading,
  error,
  formatRole,
}) {
  if (!user) return null;

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <div className={styles.overlay}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <Pencil size={20} />
            </div>

            <div>
              <h2 id="edit-user-title">Update User</h2>
              <p>Edit {formatRole(user.role)} information.</p>
            </div>
          </div>

          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            disabled={loading}
            aria-label="Close edit user modal"
          >
            <X size={21} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit}>
          <div className={styles.formGrid}>
            {fields.map(({ field, label, type, icon: Icon }) => (
              <div className={styles.formGroup} key={field}>
                <label htmlFor={`edit-${field}`}>
                  <Icon size={15} />
                  {label}
                </label>

                <input
                  id={`edit-${field}`}
                  type={type}
                  required={
                    field === " name" ||
                    field === " email" ||
                    field === " username"
                  }
                  value={form[field] || ""}
                  onChange={(e) =>
                    updateField(field, e.target.value)
                  }
                  disabled={loading}
                />
              </div>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className={styles.error} role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancel}
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.save}
              disabled={loading}
            >
              {loading ? (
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
  );
}
