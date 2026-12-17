
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getSchoolDeans } from "../../../../services/admin/schoolService.js";

import SchoolDeanList from "../../components/schoolDean/deanList/SchoolDeanList.jsx";

import styles from "./SchoolDeanManagement.module.css";

function SchoolDeanManagement() {
  const navigate = useNavigate();

  const [deans, setDeans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const fetchDeans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getSchoolDeans({
        page,
        limit: 10,
        isActive: statusFilter,
      });

      if (!Array.isArray(result.data)) {
        throw new Error("Unable to retrieve dean records.");
      }

      setDeans(result.data);
      setPagination(result.pagination || null);
    } catch (error) {
      console.error("Fetch school deans error:", error);

      setDeans([]);
      setPagination(null);
      setError(error.message || "Failed to fetch dean records.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchDeans();
  }, [fetchDeans, refreshKey]);

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleViewDean = (id) => {
    navigate(`/admin/school-deans/${id}`);
  };

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className={styles.deanManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Dean Management</h1>
          <p>View and manage school dean assignments.</p>
        </div>

        <button type="button" onClick={handleRefresh}>
          Refresh
        </button>
      </div>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      <SchoolDeanList
        deans={deans}
        loading={loading}
        statusFilter={statusFilter}
        pagination={pagination}
        onStatusChange={handleStatusChange}
        onPageChange={setPage}
        onView={handleViewDean}
      />
    </div>
  );
}

export default SchoolDeanManagement;
