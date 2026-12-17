
import { Filter, RotateCcw } from "lucide-react";

import styles from "./ConfigurationFilters.module.css";

const ConfigurationFilters = ({
  periods = [],
  selectionPeriodId = "",
  status = "",
  onSelectionPeriodChange,
  onStatusChange,
  onReset,
}) => {
  const handlePeriodChange = (event) => {
    onSelectionPeriodChange?.(event.target.value);
  };

  const handleStatusChange = (event) => {
    onStatusChange?.(event.target.value);
  };

  const handleReset = () => {
    onReset?.();
  };

  return (
    <section className={styles.filters}>
      <div className={styles.filterTitle}>
        <Filter size={18} />
        <h3>Filter Configurations</h3>
      </div>

      <div className={styles.filterControls}>
        {/* Selection Period Filter */}
        <div className={styles.filterGroup}>
          <label htmlFor="configurationPeriod">
            Selection Period
          </label>

          <select
            id="configurationPeriod"
            value={selectionPeriodId}
            onChange={handlePeriodChange}
          >
            <option value="">All Selection Periods</option>

            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name || "Unnamed Selection Period"}

                {period.academicYear?.name
                  ? ` - ${period.academicYear.name}`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Configuration Status Filter */}
        <div className={styles.filterGroup}>
          <label htmlFor="configurationStatus">
            Configuration Status
          </label>

          <select
            id="configurationStatus"
            value={status}
            onChange={handleStatusChange}
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING_APPROVAL">
              Pending Approval
            </option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {/* Reset Filters */}
        <button
          type="button"
          className={styles.resetButton}
          onClick={handleReset}
          disabled={!selectionPeriodId && !status}
        >
          <RotateCcw size={15} />
          Reset Filters
        </button>
      </div>
    </section>
  );
};

export default ConfigurationFilters;
