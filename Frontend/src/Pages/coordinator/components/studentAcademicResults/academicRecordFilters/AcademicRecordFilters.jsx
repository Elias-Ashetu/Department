import styles from "./AcademicRecordFilters.module.css";

const AcademicRecordFilters = ({
  filters,
  academicYears = [],
  onFilterChange,
  onReset,
}) => {
  return (
    <div className={styles.filters}>
      <div className={styles.searchGroup}>
        <label htmlFor="recordSearch">Search student</label>

        <input
          id="recordSearch"
          type="search"
          placeholder="Student name or university ID"
          value={filters.search || ""}
          onChange={(event) =>
            onFilterChange("search", event.target.value)
          }
        />
      </div>

      <div className={styles.filterGroup}>
        <label htmlFor="academicYear">Academic year</label>

        <select
          id="academicYear"
          value={filters.academicYearId || ""}
          onChange={(event) =>
            onFilterChange("academicYearId", event.target.value)
          }
        >
          <option value="">All academic years</option>

          {academicYears.map((year) => (
            <option key={year.id} value={year.id}>
              {year.name || year.academicYear || year.year || year.id}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.filterGroup}>
        <label htmlFor="semester">Semester</label>

        <select
          id="semester"
          value={filters.semester || ""}
          onChange={(event) =>
            onFilterChange("semester", event.target.value)
          }
        >
          <option value="">All semesters</option>
          <option value="FIRST_SEMESTER">First Semester</option>
          <option value="SECOND_SEMESTER">Second Semester</option>
        </select>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.resetButton}
          onClick={onReset}
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default AcademicRecordFilters;