
import { LoaderCircle, Search } from "lucide-react";
import DepartmentCard from "../departmentCard/DepartmentCard.jsx";
import styles from "./DepartmentList.module.css";

function DepartmentList({
  departments = [],
  selectedDepartmentIds = [],
  selectedCount = 0,
  maxPreferences = 3,
  loading = false,
  onAdd,
  onRemove,
}) {
  const selectedIds = new Set(
    selectedDepartmentIds.map(String)
  );

  const limitReached = selectedCount >= maxPreferences;

  // Temporary diagnostic: inspect the capacity received by this component.
  console.log("Departments received by DepartmentList:", departments);

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>Available Departments</h2>
          <p>Choose the departments you want to apply for.</p>
        </div>

        <span className={styles.count}>
          {departments.length} available
        </span>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <LoaderCircle size={23} className={styles.spinner} />
          <span>Loading departments...</span>
        </div>
      ) : departments.length === 0 ? (
        <div className={styles.empty}>
          <Search size={28} />
          <h3>No departments available</h3>
          <p>
            There are no departments available for this selection period.
          </p>
        </div>
      ) : (
        <div className={styles.list}>
          {departments.map((department) => {
            const isSelected = selectedIds.has(
              String(department.id)
            );

            return (
              <DepartmentCard
                key={department.id}
                department={department}
                isSelected={isSelected}
                disabled={limitReached}
                onAdd={onAdd}
                onRemove={onRemove}
              />
            );
          })}
        </div>
      )}

      {!loading && limitReached && (
        <p className={styles.limitMessage}>
          You have reached the maximum of {maxPreferences} preferences.
        </p>
      )}
    </section>
  );
}

export default DepartmentList;
