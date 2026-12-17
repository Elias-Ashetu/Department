
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getSchools,
  getSchoolById,
  createSchool,
  updateSchool,
  deleteSchool,
  updateSchoolStatus,
} from "../../../services/admin/schoolService.js";

import SchoolForm from "../components/school/schoolForm/SchoolForm.jsx";
import SchoolList from "../components/school/schoolList/SchoolList.jsx";
import SchoolDetail from "../components/school/schoolDetail/SchoolDetail.jsx";

import styles from "./SchoolManagement.module.css";

function SchoolManagement() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [showDetail, setShowDetail] = useState(false);
  const [schoolDetail, setSchoolDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const navigate = useNavigate();
  // Fetch schools
  const fetchSchools = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
        search,
      };

      if (statusFilter !== "") {
        params.isActive = statusFilter === "true";
      }

      const result = await getSchools(params);

      // Validate the expected API response
      if (!Array.isArray(result.data)) {
        throw new Error(
          "Unable to retrieve schools. Please try again later."
        );
      }

      setSchools(result.data);
      setPagination(result.pagination || null);
    } catch (error) {
      console.error("Fetch schools error:", error);

      setSchools([]);
      setPagination(null);
      setError(error.message || "Failed to fetch schools.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchSchools();
  }, [fetchSchools, refreshKey]);

  // Open create form
  const handleOpenCreateForm = () => {
    setSelectedSchool(null);
    setShowDetail(false);
    setSchoolDetail(null);
    setFormLoading(false);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Create or update school
  const handleSaveSchool = async (schoolData) => {
    try {
      setError("");
      setSuccess("");

      if (selectedSchool) {
        await updateSchool(selectedSchool.id, schoolData);
        setSuccess("School updated successfully.");
      } else {
        await createSchool(schoolData);
        setSuccess("School created successfully.");
      }

      setShowForm(false);
      setSelectedSchool(null);
      setPage(1);
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      setError(error.message || "Failed to save school.");
    }
  };

  // Open edit form
  const handleEditSchool = async (school) => {
    try {
      setError("");
      setSuccess("");
      setFormLoading(true);

      const result = await getSchoolById(school.id);

      if (!result.data) {
        throw new Error("School information was not returned by the server.");
      }

      setSelectedSchool(result.data);
      setShowDetail(false);
      setSchoolDetail(null);
      setShowForm(true);
    } catch (error) {
      setError(error.message || "Failed to fetch school information.");
    } finally {
      setFormLoading(false);
    }
  };

  // Fetch school details
  const handleViewSchool = async (id) => {
    try {
      setDetailLoading(true);
      setError("");
      setShowForm(false);
      setShowDetail(true);
      setSchoolDetail(null);

      const result = await getSchoolById(id);

      if (!result.data) {
        throw new Error("School details were not returned by the server.");
      }

      setSchoolDetail(result.data);
    } catch (error) {
      setError(error.message || "Failed to fetch school details.");
      setShowDetail(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // Close form
  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedSchool(null);
  };

  // Close details
  const handleCloseDetail = () => {
    setShowDetail(false);
    setSchoolDetail(null);
  };

  // Delete school
  const handleDeleteSchool = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this school?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteSchool(id);

      setSuccess("School deleted successfully.");

      if (schoolDetail?.id === id) {
        setShowDetail(false);
        setSchoolDetail(null);
      }

      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      setError(error.message || "Failed to delete school.");
    }
  };

  // Activate or deactivate school
  const handleToggleStatus = async (id, isActive) => {
    try {
      setError("");
      setSuccess("");

      await updateSchoolStatus(id, isActive);

      setSuccess(
        `School ${isActive ? "activated" : "deactivated"} successfully.`
      );

      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      setError(error.message || "Failed to update school status.");
    }
  };

  // Search
  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Status filter
  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  // Pagination
  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  return (
    
    <div className={styles.schoolManagement}>
     <div className={styles.pageHeader}>
  <div>
    <h1>School Management</h1>
    <p>Create and Assign schools Deans.</p>
  </div>

  {!showForm && !formLoading && !showDetail && (
    <div className={styles.headerActions}>
      <button
        type="button"
        onClick={handleOpenCreateForm}
      >
        Create School
      </button>
      <button
        type="button"
        className={styles.assignDeanButton}
        onClick={() => navigate("/admin/school-deans")}
      >
        Assign Dean
      </button>
    </div>
  )}
</div>

      {/* Messages */}
      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className={styles.successMessage} role="status">
          {success}
        </div>
      )}

      {/* Form Loading */}
      {formLoading && <p>Loading school information...</p>}

      {/* School Form */}
      {showForm && !formLoading && (
        <SchoolForm
          initialData={selectedSchool}
          onSubmit={handleSaveSchool}
          onCancel={handleCloseForm}
        />
      )}

      {/* School Details */}
      {showDetail && (
        <SchoolDetail
          school={schoolDetail}
          loading={detailLoading}
          onClose={handleCloseDetail}
          onEdit={handleEditSchool}
        />
      )}

      {/* School List */}
      {!showForm && !showDetail && !formLoading && (
        <SchoolList
          schools={schools}
          loading={loading}
          search={search}
          statusFilter={statusFilter}
          pagination={pagination}
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusChange}
          onPageChange={handlePageChange}
          onView={handleViewSchool}
          onEdit={handleEditSchool}
          onDelete={handleDeleteSchool}
          onToggleStatus={handleToggleStatus}
        />
      )}
    </div>
  );
}

export default SchoolManagement;
