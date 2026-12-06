
import styles from "./SchoolFilters.module.css";

function SchoolFilters({
  search,
  statusFilter,
  onSearchChange,
  onStatusChange,
}) {
  return (
    <div className={styles.filters}>
      <input
        type="text"
        placeholder="Search by school name or code..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="">All Schools</option>
        <option value="true">Active</option>
        <option value="false">Inactive</option>
      </select>
    </div>
  );
}

export default SchoolFilters;
