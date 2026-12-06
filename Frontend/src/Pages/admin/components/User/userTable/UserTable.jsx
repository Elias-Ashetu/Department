
import {
  Pencil,
  UserX,
  Users,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import styles from "./UserTable.module.css";

const MANAGEABLE_ROLES = [
  "DEAN",
  "COORDINATOR",
  "DEPARTMENT_HEAD",
  "SCIENTIFIC_DIRECTOR",
];

const formatRole = (role) => {
  const roleNames = {
    ADMIN: "Admin",
    DEAN: "Dean",
    COORDINATOR: "Coordinator",
    DEPARTMENT_HEAD: "Department Head",
    SCIENTIFIC_DIRECTOR: "Scientific Directorate",
  };

  return roleNames[role] || role || "-";
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return parsedDate.toLocaleDateString();
};

const canManageUser = (role) => {
  return MANAGEABLE_ROLES.includes(
    String(role || "").trim().toUpperCase()
  );
};

export default function UserTable({
  users = [],
  loading,
  error,
  onEdit,
  onDeactivate,
}) {
  if (loading) {
    return (
      <div className={styles.message}>
        <LoaderCircle size={20} className={styles.spinner} />
        <span>Loading users...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error} role="alert">
        <AlertCircle size={20} />
        <span>{error}</span>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className={styles.message}>
        <Users size={24} />
        <span>No users found.</span>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>User</th>
            <th>Username</th>
            <th>Role</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <div className={styles.userName}>
                  <strong>{user.name || "-"}</strong>
                  <span>{user.email || "-"}</span>
                </div>
              </td>

              <td>{user.username || "-"}</td>

              <td>
                <span className={styles.roleBadge}>
                  {formatRole(user.role)}
                </span>
              </td>

              <td>
                <span
                  className={
                    user.isActive
                      ? `${styles.status} ${styles.active}`
                      : `${styles.status} ${styles.inactive}`
                  }
                >
                  {user.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>{formatDate(user.createdAt)}</td>

              <td>
                {canManageUser(user.role) ? (
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.editButton}
                      onClick={() => onEdit(user.id)}
                      aria-label={`Update ${user.name || "user"}`}
                    >
                      <Pencil size={14} />
                      Update
                    </button>

                    <button
                      type="button"
                      className={styles.deactivateButton}
                      onClick={() => onDeactivate(user)}
                      disabled={!user.isActive}
                      aria-label={`Deactivate ${user.name || "user"}`}
                    >
                      <UserX size={14} />
                      Deactivate
                    </button>
                  </div>
                ) : (
                  <span className={styles.noAction}>
                    No actions
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
