
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserX,
  Users,
  LoaderCircle,
  AlertCircle,
  X,
  ShieldAlert,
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

const canManageUser = (role) =>
  MANAGEABLE_ROLES.includes(
    String(role || "").trim().toUpperCase()
  );

export default function UserTable({
  users = [],
  loading,
  error,
  onDeactivate,
}) {
  const navigate = useNavigate();

  const [selectedUser, setSelectedUser] = useState(null);
  const [deactivating, setDeactivating] = useState(false);

  const handleConfirmDeactivate = async () => {
    if (!selectedUser || deactivating) return;

    try {
      setDeactivating(true);
      await onDeactivate(selectedUser);
      setSelectedUser(null);
    } finally {
      setDeactivating(false);
    }
  };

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
    <>
      <div className={styles.wrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>User</th>
              <th>Username</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className={styles.clickableRow}
                onClick={() => navigate(`/admin/users/${user.id}`)}
                title="View user details"
              >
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

                <td>
                  {canManageUser(user.role) ? (
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.deactivateButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedUser(user);
                        }}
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

      {selectedUser && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deactivating
            ) {
              setSelectedUser(null);
            }
          }}
        >
          <div
            className={styles.modal}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="deactivate-title"
            aria-describedby="deactivate-description"
          >
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setSelectedUser(null)}
              disabled={deactivating}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <div className={styles.modalIcon}>
              <ShieldAlert size={26} />
            </div>

            <h2 id="deactivate-title">Deactivate User?</h2>

            <p
              id="deactivate-description"
              className={styles.modalDescription}
            >
              Are you sure you want to deactivate this user account?
            </p>

            <div className={styles.userPreview}>
              <div className={styles.userAvatar}>
                <Users size={20} />
              </div>

              <div>
                <strong>{selectedUser.name || "Unnamed User"}</strong>
                <span>{selectedUser.email || "No email available"}</span>
                <small>{formatRole(selectedUser.role)}</small>
              </div>
            </div>

            <div className={styles.warningText}>
              This user will no longer be able to access the system
              while their account is inactive.
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelModalButton}
                onClick={() => setSelectedUser(null)}
                disabled={deactivating}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmDeactivateButton}
                onClick={handleConfirmDeactivate}
                disabled={deactivating}
              >
                {deactivating ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className={styles.spinner}
                    />
                    Deactivating...
                  </>
                ) : (
                  <>
                    <UserX size={16} />
                    Confirm Deactivation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
