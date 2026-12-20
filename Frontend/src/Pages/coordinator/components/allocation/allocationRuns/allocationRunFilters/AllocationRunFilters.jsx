
import { Search } from "lucide-react";
import styles from "./AllocationRunFilters.module.css";

function AllocationRunFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
}) {
  return (
    <div className={styles.filters}>
      <div className={styles.searchBox}>
        <Search size={18} />

        <input
          type="text"
          placeholder="Search run number, period, or creator..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Filter allocation runs by status"
      >
        <option value="ALL">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="RUNNING">Running</option>
        <option value="COMPLETED">Completed</option>
        <option value="FAILED">Failed</option>
      </select>
    </div>
  );
}

export default AllocationRunFilters;
