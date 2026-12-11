
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { deleteUser } from "../../../services/admin/userService";
import { ROLES } from "../../../roles/roles.js";

import useUsers from "./hooks/useUsers";

import UserHeader from "../components/User/userHeader/userHeader";
import UserSearch from "../components/User/Usersearch/Usersearch";
import UserFilter from "../components/User/UserFilter/UserFilter";
import RoleFilter from "../components/User/RoleFilter/RoleFilte.jsx";
import UserFeedback from "../components/User/UserFeedback/UserFeedback";
import UserTable from "../components/User/userTable/UserTable";
import UserPagination from "../components/User/UserPagination/UserPagination";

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

  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const canManageUser = (role) => {
    const normalizedRole = String(role || "")
      .trim()
      .toUpperCase();

    return MANAGEABLE_ROLES.includes(normalizedRole);
  };

  // DEACTIVATE USER
  const handleDeleteUser = async (user) => {
  if (!canManageUser(user.role)) {
    setActionError("You are not allowed to deactivate this user.");
    return;
  }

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

  return (
    <div className={styles.userManagement}>
      <UserHeader
        onCreateUser={() => {
          setActionError("");
          setSuccessMessage("");
          navigate("/admin/users/create");
        }}
      />

      {/* SEARCH AND STATUS FILTERS */}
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

      {/* ROLE FILTER */}
      <RoleFilter
        selectedRole={selectedRole}
        onRoleChange={handleRoleChange}
      />

      {/* FEEDBACK */}
      <UserFeedback
        successMessage={successMessage}
        actionError={actionError}
        onClearSuccess={() => setSuccessMessage("")}
      />

      {/* USER LIST */}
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
    </div>
  );
}

export default UserManagement;
