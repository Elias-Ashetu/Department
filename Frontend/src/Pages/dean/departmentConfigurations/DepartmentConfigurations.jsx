
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Eye,
} from "lucide-react";

import { getDepartmentConfigurations } from "../../../services/dean/departmentConfigurationService";

import styles from "./DepartmentConfigurations.module.css";

const STATUS_OPTIONS = [
  "ALL",
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "REJECTED",
];

const formatStatus = (status) =>
  status?.replaceAll("_", " ") || "UNKNOWN";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString();
};

function DepartmentConfigurations() {
  const navigate = useNavigate();

  const [configurations, setConfigurations] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [filters, setFilters] = useState({
    selectionPeriodId: "",
    departmentId: "",
    status: "PENDING_APPROVAL",
  });

  const [searchDepartment, setSearchDepartment] = useState("");
  const [searchPeriod, setSearchPeriod] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchConfigurations = useCallback(
    async (page = 1, showRefresh = false) => {
      try {
        setError("");

        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const result = await getDepartmentConfigurations({
          selectionPeriodId: filters.selectionPeriodId,
          departmentId: filters.departmentId,
          status: filters.status === "ALL" ? "" : filters.status,
          page,
          limit: pagination.limit,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        setConfigurations(
          Array.isArray(result.data) ? result.data : []
        );

        setPagination((prev) => ({
          ...prev,
          ...(result.pagination || {}),
        }));
      } catch (err) {
        setError(
          err.message || "Failed to load department configurations."
        );
        setConfigurations([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filters, pagination.limit]
  );

  useEffect(() => {
    fetchConfigurations(1);
  }, [fetchConfigurations]);

  const handleFilter = (event) => {
    event.preventDefault();

    setFilters({
      selectionPeriodId: searchPeriod.trim(),
      departmentId: searchDepartment.trim(),
      status: filters.status,
    });
  };

  const handleStatusChange = (event) => {
    setFilters((prev) => ({
      ...prev,
      status: event.target.value,
    }));
  };

  const handleReset = () => {
    setSearchDepartment("");
    setSearchPeriod("");

    setFilters({
      selectionPeriodId: "",
      departmentId: "",
      status: "PENDING_APPROVAL",
    });
  };

  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.page
    ) {
      return;
    }

    fetchConfigurations(page);
  };

  const handleRefresh = () => {
    fetchConfigurations(pagination.page, true);
  };

  const handleView = (configuration) => {
    navigate(
      `/dean/department-configurations/${configuration.id}`,
      {
        state: { configuration },
      }
    );
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h2>Department Configuration Review</h2>
          <p>
            Review, approve, or reject department selection configurations.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className={styles.statistics}>
        <div className={styles.statItem}>
          <span>Total Configurations</span>
          <strong>{pagination.total}</strong>
        </div>

        <div className={styles.statItem}>
          <span>Current Page</span>
          <strong>
            {pagination.page} / {pagination.totalPages}
          </strong>
        </div>
      </div>

      {/* Filters */}
      <form className={styles.filters} onSubmit={handleFilter}>
        <div className={styles.filterHeader}>
          <h3>Filter Configurations</h3>

          <button
            type="button"
            onClick={handleReset}
            className={styles.resetButton}
          >
            Reset Filters
          </button>
        </div>

        <div className={styles.filterGrid}>
          <div className={styles.filterField}>
            <label htmlFor="departmentId">Department ID</label>
            <input
              id="departmentId"
              type="text"
              placeholder="Enter department ID"
              value={searchDepartment}
              onChange={(e) => setSearchDepartment(e.target.value)}
            />
          </div>

          <div className={styles.filterField}>
            <label htmlFor="selectionPeriodId">
              Selection Period ID
            </label>
            <input
              id="selectionPeriodId"
              type="text"
              placeholder="Enter selection period ID"
              value={searchPeriod}
              onChange={(e) => setSearchPeriod(e.target.value)}
            />
          </div>

          <div className={styles.filterField}>
            <label htmlFor="status">Approval Status</label>
            <select
              id="status"
              value={filters.status}
              onChange={handleStatusChange}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL"
                    ? "All Statuses"
                    : formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className={styles.searchButton}>
            <Search size={17} />
            Apply Filters
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Table */}
      <div className={styles.tableContainer}>
        <div className={styles.tableHeader}>
          <h3>Department Configurations</h3>
          <span>{pagination.total} records found</span>
        </div>

        {loading ? (
          <div className={styles.message}>
            Loading configurations...
          </div>
        ) : configurations.length === 0 ? (
          <div className={styles.message}>
            No department configurations found.
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <table>
              <thead>
                <tr>
                  <th>Department ID</th>
                  <th>Selection Period ID</th>
                  <th>Proposed Capacity</th>
                  <th>Approved Capacity</th>
                  <th>Female Quota</th>
                  <th>Status</th>
                  <th>Submitted Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {configurations.map((item) => (
                  <tr key={item.id}>
                    <td>{item.departmentId}</td>
                    <td>{item.selectionPeriodId}</td>
                    <td>{item.proposedCapacity ?? "—"}</td>
                    <td>{item.approvedCapacity ?? "—"}</td>
                    <td>
                      {item.femaleQuotaPercentage != null
                        ? `${item.femaleQuotaPercentage}%`
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`${styles.status} ${styles[item.status]}`}
                      >
                        {formatStatus(item.status)}
                      </span>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => handleView(item)}
                        title="View configuration"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && configurations.length > 0 && (
          <div className={styles.pagination}>
            <span>
              Showing page {pagination.page} of {pagination.totalPages}
            </span>

            <div>
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DepartmentConfigurations;
