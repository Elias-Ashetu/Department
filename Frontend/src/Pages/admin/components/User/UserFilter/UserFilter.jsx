
import { useState } from "react";
import { Filter, ChevronDown, ChevronUp, Check } from "lucide-react";
import styles from "./UserFilter.module.css";

export default function UserFilter({
  isActive,
  setIsActive,
  setCurrentPage,
}) {
  const [showFilters, setShowFilters] = useState(false);

  const handleStatusChange = (status) => {
    setIsActive(status);
    setCurrentPage(1);
    setShowFilters(false);
  };

  return (
    <div className={styles.filterContainer}>
      <button
        type="button"
        className={styles.filterButton}
        onClick={() => setShowFilters((prev) => !prev)}
        aria-expanded={showFilters}
        aria-haspopup="true"
      >
        <Filter size={17} />
        <span>Filter</span>
        {showFilters ? (
          <ChevronUp size={16} />
        ) : (
          <ChevronDown size={16} />
        )}
      </button>

      {showFilters && (
        <div className={styles.dropdown}>
          <button
            type="button"
            className={isActive === "" ? styles.active : ""}
            onClick={() => handleStatusChange("")}
          >
            <span>All Statuses</span>
            {isActive === "" && <Check size={16} />}
          </button>

          <button
            type="button"
            className={isActive === "true" ? styles.active : ""}
            onClick={() => handleStatusChange("true")}
          >
            <span>Active</span>
            {isActive === "true" && <Check size={16} />}
          </button>

          <button
            type="button"
            className={isActive === "false" ? styles.active : ""}
            onClick={() => handleStatusChange("false")}
          >
            <span>Inactive</span>
            {isActive === "false" && <Check size={16} />}
          </button>
        </div>
      )}
    </div>
  );
}
