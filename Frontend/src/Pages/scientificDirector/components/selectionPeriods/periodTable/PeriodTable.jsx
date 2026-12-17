
import { Link } from "react-router-dom";

import {
  Plus,
  ClipboardList,
  LoaderCircle,
  AlertCircle,
  Eye,
} from "lucide-react";

import SelectionPeriodStatusBadge from
  "../periodStatusBadge/PeriodStatusBadge";

import styles from "./PeriodTable.module.css";

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const SelectionPeriodTable = ({
  periods = [],
  loading,
  error,
  onRetry,
  search,
  status,
  type,
}) => {
  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "ALL" ||
    type !== "ALL";

  return (
    <div className={styles.tableContainer}>
      {/* TABLE HEADER */}

      <div className={styles.tableHeader}>
        <div>
          <h2>All Selection Periods</h2>

          <p>
            {periods.length} selection period
            {periods.length !== 1 ? "s" : ""} found
          </p>
        </div>
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div className={styles.loadingState}>
          <LoaderCircle
            className={styles.spinning}
            size={28}
          />

          <span>Loading selection periods...</span>
        </div>
      ) : error ? (
        /* ERROR STATE */

        <div className={styles.errorMessage}>
          <AlertCircle size={19} />

          <span>{error}</span>

          <button type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : periods.length === 0 ? (
        /* EMPTY STATE */

        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <ClipboardList size={30} />
          </div>

          <h3>No selection periods found</h3>

          <p>
            {hasActiveFilters
              ? "Try changing your search or filters."
              : "Create a selection period to begin managing the department selection process."}
          </p>

          {!hasActiveFilters && (
            <Link
              to="/scientific-director/selection-periods/create"
              className={styles.emptyButton}
            >
              <Plus size={17} />
              Create Selection Period
            </Link>
          )}
        </div>
      ) : (
        /* SELECTION PERIOD TABLE */

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Selection Period</th>
                <th>Academic Year</th>
                <th>Type</th>
                <th>Preference Schedule</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {periods.map((period) => (
                <tr key={period.id}>
                  {/* PERIOD NAME */}

                  <td>
                    <div className={styles.periodName}>
                      <strong>{period.name}</strong>

                      <span>
                        {period.description || "No description"}
                      </span>
                    </div>
                  </td>

                  {/* ACADEMIC YEAR */}

                  <td>
                    {period.academicYear?.name || "—"}
                  </td>

                  {/* TYPE */}

                  <td>
                    <span className={styles.typeBadge}>
                      {period.type}
                    </span>
                  </td>

                  {/* PREFERENCE SCHEDULE */}

                  <td>
                    <div className={styles.dateRange}>
                      <span>
                        {formatDate(period.preferenceStartDate)}
                      </span>

                      <span>to</span>

                      <span>
                        {formatDate(period.preferenceEndDate)}
                      </span>
                    </div>
                  </td>

                  {/* STATUS */}

                  <td>
                    <SelectionPeriodStatusBadge
                      status={period.status}
                    />
                  </td>

                  {/* ACTION */}

                  <td>
                    <Link
                      to={`/scientific-director/selection-periods/${period.id}`}
                      className={styles.viewButton}
                      title="View selection period"
                    >
                      <Eye size={17} />
                      <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SelectionPeriodTable;
