
import { useCallback, useEffect, useState } from "react";

import DepartmentForm from "../../components/departments/departmentForm/DepartmentForm.jsx";
import DepartmentList from "../../components/departments/departmentList/DepartmentList.jsx";
import DepartmentDetails from "../../components/departments/departmentDetails/departmentDetails.jsx";
import DepartmentEdit from "../../components/departments/departmentEdit/departmentEdit.jsx";

import {
  getDepartments,
  getDepartmentById,
} from "../../../../services/admin/departmentService.js";

import styles from "./Department.module.css";

export default function Department() {
  const [activeView, setActiveView] = useState("list");

  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [editingDepartment, setEditingDepartment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");

  // Fetch departments
  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getDepartments();

      setDepartments(result || []);
    } catch (err) {
      setError(err.message || "Failed to load departments.");
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  // View department details
  const handleViewDetails = async (departmentId) => {
    try {
      setActiveView("details");
      setSelectedDepartment(null);
      setDetailsLoading(true);
      setDetailsError("");

      const result = await getDepartmentById(departmentId);

      setSelectedDepartment(result);
    } catch (err) {
      setDetailsError(
        err.message || "Failed to load department details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Return to list after successful creation
  const handleCreateSuccess = async () => {
    setActiveView("list");
    await fetchDepartments();
  };

  // Return to department list
  const handleBackToList = () => {
    setActiveView("list");
    setSelectedDepartment(null);
    setEditingDepartment(null);
    setDetailsError("");
  };

  // Open department edit form
  const handleEditDepartment = (department) => {
    setEditingDepartment(department);
    setActiveView("edit");
  };

  // Return to department details after successful update
  const handleUpdateSuccess = async () => {
    if (!editingDepartment?.id) return;

    await handleViewDetails(editingDepartment.id);

    setEditingDepartment(null);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingDepartment(null);
    setActiveView("details");
  };

  return (
    <div className={styles.departmentPage}>
      {/* Department List */}
      {activeView === "list" && (
        <>
          <div className={styles.pageHeader}>
            <div>
              <h2>Departments</h2>
              <p>View and manage university departments.</p>
            </div>

            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => setActiveView("form")}
            >
              + Create Department
            </button>
          </div>

          <section className={styles.listCard}>
            <div className={styles.sectionHeader}>
              <h3>Department List</h3>
              <span>{departments.length} Departments</span>
            </div>

            <DepartmentList
              departments={departments}
              loading={loading}
              error={error}
              onViewDetails={handleViewDetails}
            />
          </section>
        </>
      )}

      {/* Create Department */}
      {activeView === "form" && (
        <>
          <div className={styles.formNavigation}>
            <button
              type="button"
              className={styles.backButton}
              onClick={handleBackToList}
            >
              ← Back to Departments
            </button>
          </div>

          <DepartmentForm onSuccess={handleCreateSuccess} />
        </>
      )}

      {/* Department Details */}
      {activeView === "details" && (
        <DepartmentDetails
          department={selectedDepartment}
          loading={detailsLoading}
          error={detailsError}
          onBack={handleBackToList}
          onEdit={handleEditDepartment}
        />
      )}

      {/* Edit Department */}
      {activeView === "edit" && (
        <>
          <div className={styles.formNavigation}>
            <button
              type="button"
              className={styles.backButton}
              onClick={handleCancelEdit}
            >
              ← Back to Details
            </button>
          </div>

          <DepartmentEdit
            department={editingDepartment}
            onSuccess={handleUpdateSuccess}
            onCancel={handleCancelEdit}
          />
        </>
      )}
    </div>
  );
}
