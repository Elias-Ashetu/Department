
import { CheckCircle2, Plus } from "lucide-react";
import styles from "./DepartmentCard.module.css";

function DepartmentCard({
  department,
  isSelected = false,
  onAdd,
  onRemove,
  disabled = false,
}) {
  if (!department) return null;

  const approvedCapacity = department.approvedCapacity;

  return (
    <article
      className={`${styles.card} ${
        isSelected ? styles.selected : ""
      }`}
    >
      <div className={styles.information}>
        <h3>{department.name || "Unnamed Department"}</h3>

        <p>
          Approved capacity:{" "}
          <span>
            {approvedCapacity ?? "N/A"}
          </span>
        </p>

        {department.femaleQuotaPercentage !== null &&
          department.femaleQuotaPercentage !== undefined && (
            <p>
              Female qoata:{" "}
              <span>
                {department.femaleQuotaPercentage}%
              </span>
            </p>
          )}
      </div>

      <button
        type="button"
        className={
          isSelected ? styles.removeButton : styles.addButton
        }
        disabled={disabled && !isSelected}
        onClick={() =>
          isSelected
            ? onRemove?.(department)
            : onAdd?.(department)
        }
      >
        {isSelected ? (
          <>
            <CheckCircle2 size={16} />
            Added
          </>
        ) : (
          <>
            <Plus size={16} />
            Add
          </>
        )}
      </button>
    </article>
  );
}

export default DepartmentCard;
