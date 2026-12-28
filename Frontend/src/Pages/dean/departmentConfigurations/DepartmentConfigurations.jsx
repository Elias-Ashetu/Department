
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Search,
  X,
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

const getDepartmentName = (item) => {
  const department = item.department;

  if (typeof department === "string") {
    return department;
  }

  return (
    department?.name ||
    department?.departmentName ||
    item.departmentName ||
    "Department name unavailable"
  );
};

const getSelectionPeriodName = (item) => {
  const period = item.selectionPeriod;

  if (typeof period === "string") {
    return period;
  }

  return (
    period?.name ||
    period?.periodName ||
    item.selectionPeriodName ||
    "Selection period name unavailable"
  );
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

  const [searchDepartment, setSearchDepartment] = useState("");
  const [searchPeriod, setSearchPeriod] = useState("");
  const [status, setStatus] = useState("ALL");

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
    [pagination.limit]
  );

  useEffect(() => {
    fetchConfigurations(1);
  }, [fetchConfigurations]);

  // Automatic filtering of currently loaded records
  const filteredConfigurations = useMemo(() => {
    const departmentQuery = searchDepartment.trim().toLowerCase();
    const periodQuery = searchPeriod.trim().toLowerCase();

    return configurations.filter((item) => {
      const departmentName = getDepartmentName(item).toLowerCase();
      const periodName = getSelectionPeriodName(item).toLowerCase();

      const matchesDepartment =
        !departmentQuery || departmentName.includes(departmentQuery);

      const matchesPeriod =
        !periodQuery || periodName.includes(periodQuery);

      const matchesStatus =
        status === "ALL" || item.status === status;

      return (
        matchesDepartment &&
        matchesPeriod &&
        matchesStatus
      );
    });
  }, [configurations, searchDepartment, searchPeriod, status]);

  const handleReset = () => {
    setSearchDepartment("");
    setSearchPeriod("");
    setStatus("ALL");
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
    if (!configuration?.id) return;

    navigate(
      `/dean/department-configurations/${configuration.id}`,
      {
        state: { configuration },
      }
    );
  };

  const handleRowKeyDown = (event, configuration) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleView(configuration);
    }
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

      {/* Automatic Search and Filters */}
      <div className={styles.filters}>
        <div className={styles.filterHeader}>
          <h3>Search Configurations</h3>

          <button
            type="button"
            onClick={handleReset}
            className={styles.resetButton}
          >
            <X size={14} />
            Clear Filters
          </button>
        </div>

        <div className={styles.filterGrid}>
          <div className={styles.filterField}>
            <label htmlFor="departmentSearch">
              Department Name
            </label>

            <div className={styles.searchInputWrapper}>
              <Search size={16} />

              <input
                id="departmentSearch"
                type="text"
                placeholder="Search department name..."
                value={searchDepartment}
                onChange={(e) => setSearchDepartment(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="periodSearch">
              Selection Period Name
            </label>

            <div className={styles.searchInputWrapper}>
              <Search size={16} />

              <input
                id="periodSearch"
                type="text"
                placeholder="Search selection period..."
                value={searchPeriod}
                onChange={(e) => setSearchPeriod(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="status">Approval Status</label>

            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === "ALL"
                    ? "All Statuses"
                    : formatStatus(option)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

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

          <span>
            {loading
              ? "Loading..."
              : `${filteredConfigurations.length} records shown`}
          </span>
        </div>

        {loading ? (
          <div className={styles.message}>
            Loading configurations...
          </div>
        ) : filteredConfigurations.length === 0 ? (
          <div className={styles.message}>
            {configurations.length === 0
              ? "No department configurations found."
              : "No configurations match your search."}
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Selection Period</th>
                  <th>Proposed Capacity</th>
                  <th>Approved Capacity</th>
                  <th>Female Quota</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredConfigurations.map((item) => (
                  <tr
                    key={item.id}
                    className={styles.clickableRow}
                    onClick={() => handleView(item)}
                    onKeyDown={(event) =>
                      handleRowKeyDown(event, item)
                    }
                    tabIndex={0}
                    role="link"
                    aria-label={`View configuration for ${getDepartmentName(item)}`}
                  >
                    <td>{getDepartmentName(item)}</td>

                    <td>{getSelectionPeriodName(item)}</td>

                    <td>{item.proposedCapacity ?? "—"}</td>

                    <td>{item.approvedCapacity ?? "—"}</td>

                    <td>
                      {item.femaleQuotaPercentage != null
                        ? `${item.femaleQuotaPercentage}%`
                        : "—"}
                    </td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[item.status] || ""
                        }`}
                      >
                        {formatStatus(item.status)}
                      </span>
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
