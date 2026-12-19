
import {
  ArrowDown,
  ArrowUp,
  ListOrdered,
  Trash2,
} from "lucide-react";
import styles from "./PreferenceOrder.module.css";

function PreferenceOrder({
  preferences = [],
  maxPreferences = 3,
  onMove,
  onRemove,
  disabled = false,
}) {
  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>Your Preference Order</h2>
          <p>Arrange departments according to your priorities.</p>
        </div>

        <span className={styles.counter}>
          {preferences.length}/{maxPreferences}
        </span>
      </div>

      {preferences.length === 0 ? (
        <div className={styles.empty}>
          <ListOrdered size={30} />
          <strong>No preferences selected</strong>
          <p>Add departments from the available departments list.</p>
        </div>
      ) : (
        <ol className={styles.list}>
          {preferences.map((department, index) => (
            <li className={styles.item} key={department.id}>
              <span className={styles.rank}>{index + 1}</span>

              <div className={styles.information}>
                <strong>{department.name}</strong>
                <span>{department.code || "No department code"}</span>
              </div>

              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={() => onMove?.(index, -1)}
                  disabled={disabled || index === 0}
                  aria-label={`Move ${department.name} up`}
                  title="Move up"
                >
                  <ArrowUp size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => onMove?.(index, 1)}
                  disabled={disabled || index === preferences.length - 1}
                  aria-label={`Move ${department.name} down`}
                  title="Move down"
                >
                  <ArrowDown size={17} />
                </button>

                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => onRemove?.(department)}
                  disabled={disabled}
                  aria-label={`Remove ${department.name}`}
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className={styles.hint}>
        Your first preference has the highest priority.
      </div>
    </section>
  );
}

export default PreferenceOrder;
