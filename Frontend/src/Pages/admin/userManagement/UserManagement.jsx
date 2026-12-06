
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getUserById,
  updateUser,
  deleteUser,
} from "../../../services/admin/userService";

import { ROLES } from "../../../roles/roles.js";

import useUsers from "./hooks/useUsers";

import UserHeader from "../components/User/userHeader/userHeader";
import UserSearch from "../components/User/Usersearch/Usersearch";
import UserFilter from "../components/User/UserFilter/UserFilter";
import RoleFilter from "../components/User/RoleFilter/RoleFilte.jsx";
import UserFeedback from "../components/User/UserFeedback/UserFeedback";
import UserTable from "../components/User/userTable/UserTable";
import UserPagination from "../components/User/UserPagination/UserPagination";
import EditUserModal from "../components/User/EditUserModal/EditUserModal";

import styles from "./UserManagement.module.css";

const MANAGEABLE_ROLES = [
  ROLES.DEAN,
  ROLES.COORDINATOR,
  ROLES.DEPARTMENT_HEAD,
  ROLES.SCIENTIFIC_DIRECTOR,
];

function UserManagement() {
  const navigate = useNavigate();

  const {
    users,
    listLoading,
    listError,
    search,
    setSearch,
    selectedRole,
    isActive,
    setIsActive,
    currentPage,
    setCurrentPage,
    pagination,
    handleRoleChange,
    refreshUsers,
  } = useUsers();

  // Edit user state
  const [editingUser, setEditingUser] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    username: "",
    employeeId: "",
    phone: "",
    jobTitle: "",
    office: "",
  });

  // Feedback state
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Format role names
  const formatRole = (role) => {
    const roleNames = {
      [ROLES.ADMIN]: "Admin",
      [ROLES.DEAN]: "Dean",
      [ROLES.COORDINATOR]: "Coordinator",
      [ROLES.DEPARTMENT_HEAD]: "Department Head",
      [ROLES.SCIENTIFIC_DIRECTOR]: "Scientific Directorate",
    };

    return roleNames[role] || role || "-";
  };

  // Check whether Admin can manage this role
  const canManageUser = (role) => {
    const normalizedRole = String(role || "")
      .trim()
      .toUpperCase();

    return MANAGEABLE_ROLES.includes(normalizedRole);
  };

  // ------------------------------------
  // OPEN EDIT USER MODAL
  // ------------------------------------
  const handleEditUser = async (id) => {
    setActionError("");
    setSuccessMessage("");
    setEditLoading(true);

    try {
      const result = await getUserById(id);
      const details = result.data;

      if (!details) {
        throw new Error("User information was not found.");
      }

      if (!canManageUser(details.role)) {
        throw new Error(
          `Cannot update this account. Returned role: ${details.role}`
        );
      }

      const profile = details.employeeProfile || {};

      const populatedForm = {
        name: details.name || "",
        email: details.email || "",
        username: details.username || "",
        employeeId: profile.employeeId || "",
        phone: profile.phone || "",
        jobTitle: profile.jobTitle || "",
        office: profile.office || "",
      };

      setEditForm(populatedForm);
      setEditingUser(details);

    } catch (err) {
      console.error("Unable to fetch user:", err);

      setActionError(
        err.message || "Unable to load user details."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ------------------------------------
  // UPDATE USER
  // ------------------------------------
  const handleUpdateUser = async (e) => {
    e.preventDefault();

    if (!editingUser || !canManageUser(editingUser.role)) {
      setActionError("You are not allowed to update this user.");
      return;
    }

    setEditLoading(true);
    setActionError("");
    setSuccessMessage("");

    try {
      await updateUser(editingUser.id, editForm);

      setEditingUser(null);

      setSuccessMessage(
        "User information updated successfully."
      );

      await refreshUsers();

    } catch (err) {
      console.error("Update user error:", err);

      setActionError(
        err.message || "Unable to update user."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ------------------------------------
  // DEACTIVATE USER
  // ------------------------------------
  const handleDeleteUser = async (user) => {
    if (!canManageUser(user.role)) {
      setActionError("You are not allowed to deactivate this user.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${user.name}'s account?`
    );

    if (!confirmed) return;

    setActionError("");
    setSuccessMessage("");

    try {
      await deleteUser(user.id);

      setSuccessMessage(
        `${user.name}'s account was deactivated successfully.`
      );

      await refreshUsers();

    } catch (err) {
      console.error("Deactivate user error:", err);

      setActionError(
        err.message || "Unable to deactivate user."
      );
    }
  };

  // ------------------------------------
  // RENDER
  // ------------------------------------
  return (
    <div className={styles.userManagement}>

      <UserHeader
        onCreateUser={() => {
          setActionError("");
          setSuccessMessage("");
          navigate("/admin/users/create");
        }}
      />

      {/* Search and status filters */}
      <div className={styles.searchAndFilter}>
        <UserSearch
          search={search}
          setSearch={setSearch}
          setCurrentPage={setCurrentPage}
        />

        <UserFilter
          isActive={isActive}
          setIsActive={setIsActive}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {/* Role filter */}
      <RoleFilter
        selectedRole={selectedRole}
        onRoleChange={handleRoleChange}
      />

      {/* Success and error messages */}
      <UserFeedback
        successMessage={successMessage}
        actionError={actionError}
        onClearSuccess={() => setSuccessMessage("")}
      />

      {/* User list */}
      <div className={styles.userList}>
        <div className={styles.listHeader}>
          <div>
            <h2>User Accounts</h2>
            <p>{pagination.totalUsers} users found</p>
          </div>
        </div>

        <UserTable
          users={users}
          loading={listLoading}
          error={listError}
          onEdit={handleEditUser}
          onDeactivate={handleDeleteUser}
          canManageUser={canManageUser}
        />

        {!listLoading && !listError && users.length > 0 && (
          <UserPagination
            currentPage={pagination.currentPage || currentPage}
            totalPage={pagination.totalPage || 1}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {/* Edit user modal */}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          form={editForm}
          setForm={setEditForm}
          onSubmit={handleUpdateUser}
          onClose={() => setEditingUser(null)}
          loading={editLoading}
          error={actionError}
          formatRole={formatRole}
        />
      )}

    </div>
  );
}

export default UserManagement;
