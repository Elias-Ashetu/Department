
import {
  Search,
  RefreshCw,
} from "lucide-react";

import styles from "./periodFilters.module.css";

const STATUS_OPTIONS = [
  "ALL",
  "DRAFT",
  "UPCOMING",
  "OPEN",
  "CLOSED",
  "COMPLETED",
  "CANCELLED",
];

const formatStatus = (status) => {
  const statusNames = {
    DRAFT: "Draft",
    UPCOMING: "Upcoming",
    OPEN: "Open",
    CLOSED: "Closed",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };

  return statusNames[status] || status;
};

const SelectionPeriodFilters = ({
  search,
  setSearch,
  status,
  setStatus,
  type,
  setType,
  onRefresh,
  loading,
}) => {
  return (
    <div className={styles.filterSection}>
      <div className={styles.searchBox}>
        <Search size={18} />

        <input
          type="text"
          placeholder="Search selection periods..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option === "ALL"
              ? "All Statuses"
              : formatStatus(option)}
          </option>
        ))}
      </select>

      <select
        value={type}
        onChange={(event) => setType(event.target.value)}
      >
        <option value="ALL">All Types</option>
        <option value="REGULAR">Regular</option>
        <option value="ADDITIONAL">Additional</option>
        <option value="SPECIAL">Special</option>
      </select>

      <button
        type="button"
        className={styles.refreshButton}
        onClick={onRefresh}
        disabled={loading}
        title="Refresh selection periods"
      >
        <RefreshCw
          size={17}
          className={loading ? styles.spinning : ""}
        />
      </button>
    </div>
  );
};

export default SelectionPeriodFilters;
