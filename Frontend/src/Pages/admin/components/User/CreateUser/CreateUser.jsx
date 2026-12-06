
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Mail,
  IdCard,
  ShieldCheck,
  UserPlus,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { createUser } from "../../../../../services/admin/userService";
import { ROLES } from "../../../../../roles/roles.js";

import styles from "./CreateUser.module.css";

function CreateUser() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    employeeId: "",
    role: ROLES.DEAN,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CREATE USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const userData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        employeeId: formData.employeeId.trim(),
        role: formData.role,
      };

      // Create account only.
      // Department assignment is handled separately.
      const result = await createUser(userData);

      if (!result?.user) {
        throw new Error(
          "User was created, but the response was incomplete."
        );
      }

      navigate("/admin/users/created", {
        state: {
          account: {
            id: result.user.id,
            name: result.user.name,
            employeeId: formData.employeeId.trim(),
            email: result.user.email,
            username: result.user.username,
            role: result.user.role,
            isActive: result.user.isActive,
            temporaryPassword: result.temporaryPassword,
          },
        },
      });
    } catch (err) {
      console.error("Create user error:", err);

      setError(err.message || "Unable to create user.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <UserPlus size={22} />
            </div>

            <div>
              <h2>Create User Account</h2>
              <p>
                Create an account for a university staff member.
              </p>
            </div>
          </div>

          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate("/admin/users")}
            disabled={loading}
          >
            <ArrowLeft size={17} />
            <span>Back to Users</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formHeading}>
            <h3>Account Information</h3>
            <p>Enter the staff member's information below.</p>
          </div>

          <div className={styles.formGrid}>

            {/* Full Name */}
            <div className={styles.formGroup}>
              <label htmlFor="create-name">
                <User size={15} />
                Full Name
              </label>

              <input
                id="create-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter full name"
                autoComplete="name"
                required
              />
            </div>

            {/* Email */}
            <div className={styles.formGroup}>
              <label htmlFor="create-email">
                <Mail size={15} />
                Email Address
              </label>

              <input
                id="create-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                autoComplete="email"
                required
              />
            </div>

            {/* Employee ID */}
            <div className={styles.formGroup}>
              <label htmlFor="create-employeeId">
                <IdCard size={15} />
                Employee ID
              </label>

              <input
                id="create-employeeId"
                type="text"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                placeholder="Enter employee ID"
                required
              />
            </div>

            {/* Role */}
            <div className={styles.formGroup}>
              <label htmlFor="create-role">
                <ShieldCheck size={15} />
                User Role
              </label>

              <select
                id="create-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="">Select Role</option>

                <option value={ROLES.DEAN}>Dean</option>

                <option value={ROLES.COORDINATOR}>
                  Coordinator
                </option>

                <option value={ROLES.DEPARTMENT_HEAD}>
                  Department Head
                </option>

                <option value={ROLES.SCIENTIFIC_DIRECTOR}>
                  Scientific Directorate
                </option>
              </select>
            </div>

          </div>

          {/* Error Message */}
          {error && (
            <div className={styles.error} role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => navigate("/admin/users")}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className={styles.createButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className={styles.spinner} size={17} />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Create User
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateUser;
