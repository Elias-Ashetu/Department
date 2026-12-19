
import { CheckCircle2, Send } from "lucide-react";
import styles from "./PreferenceReview.module.css";

function PreferenceReview({
  period,
  preferences = [],
  onSubmit,
  submitting = false,
  disabled = false,
}) {
  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div className={styles.icon}>
          <CheckCircle2 size={20} />
        </div>

        <div>
          <h2>Review Your Preferences</h2>
          <p>Check your choices before submitting them.</p>
        </div>
      </div>

      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <span>Selection period</span>
          <strong>{period?.name || "Not selected"}</strong>
        </div>

        <div className={styles.summaryRow}>
          <span>Academic year</span>
          <strong>{period?.academicYear?.name || "Not specified"}</strong>
        </div>

        <div className={styles.summaryRow}>
          <span>Number of preferences</span>
          <strong>{preferences.length}</strong>
        </div>
      </div>

      <div className={styles.preferenceSummary}>
        <h3>Submission order</h3>

        {preferences.length === 0 ? (
          <p className={styles.empty}>No departments selected.</p>
        ) : (
          <ol>
            {preferences.map((department, index) => (
              <li key={department.id}>
                <span>{index + 1}</span>
                <strong>{department.name}</strong>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className={styles.notice}>
        Your preferences will be submitted in the order shown above.
        Make sure the order is correct before continuing.
      </p>

      <button
        type="button"
        className={styles.submitButton}
        onClick={onSubmit}
        disabled={
          disabled || submitting || preferences.length === 0
        }
      >
        <Send size={17} />
        {submitting ? "Submitting..." : "Confirm and Submit"}
      </button>
    </section>
  );
}

export default PreferenceReview;
