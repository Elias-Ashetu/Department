
import {
  GraduationCap,
  CalendarDays,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

import styles from "./SelectionPeriodInfo.module.css";

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function SelectionPeriodInfo({
  periods = [],
  selectedPeriodId = "",
  onPeriodChange,
  period,
  maxPreferences = 3,
  disabled = false,
}) {
  if (!periods.length) {
    return null;
  }

  // Preference submission deadline information
  const now = new Date();

  const start = period?.preferenceStartDate
    ? new Date(period.preferenceStartDate)
    : null;

  const end = period?.preferenceEndDate
    ? new Date(period.preferenceEndDate)
    : null;

  const validStart = start && !Number.isNaN(start.getTime());
  const validEnd = end && !Number.isNaN(end.getTime());

  const isBeforeStart = validStart && now < start;
  const isAfterEnd = validEnd && now > end;

  const isAvailable =
    (!validStart || !isBeforeStart) &&
    (!validEnd || !isAfterEnd);

  let deadlineTitle = "Submission window";
  let deadlineMessage = "Preference submission is currently available.";
  let deadlineClass = styles.available;

  if (isBeforeStart) {
    deadlineTitle = "Submission not started";
    deadlineMessage = `Preference submission starts on ${formatDate(
      period.preferenceStartDate
    )}.`;
    deadlineClass = styles.unavailable;
  } else if (isAfterEnd) {
    deadlineTitle = "Submission deadline passed";
    deadlineMessage = `The submission deadline passed on ${formatDate(
      period.preferenceEndDate
    )}.`;
    deadlineClass = styles.expired;
  }

  return (
    <section className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.icon}>
          <GraduationCap size={23} />
        </div>

        <div className={styles.headerContent}>
          <h2>Selection Period</h2>
          <p>
            Choose and review the selection period for your preferences.
          </p>
        </div>
      </div>

      {/* Selection Period Dropdown */}
      {periods.length > 1 && (
        <div className={styles.selectGroup}>
          <label htmlFor="selection-period">
            Available selection periods
          </label>

          <select
            id="selection-period"
            value={selectedPeriodId}
            onChange={(event) =>
              onPeriodChange?.(event.target.value)
            }
            disabled={disabled}
          >
            {periods.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.academicYear?.name
                  ? ` — ${item.academicYear.name}`
                  : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {period && (
        <>
          {/* Period Name */}
          <div className={styles.periodHeading}>
            <div>
              <span className={styles.eyebrow}>
                CURRENT SELECTION
              </span>
              <h3>{period.name}</h3>
            </div>

            <span className={styles.periodType}>
              {period.type || "Selection period"}
            </span>
          </div>

          {period.description && (
            <p className={styles.description}>
              {period.description}
            </p>
          )}

          {/* Period Details */}
          <div className={styles.details}>
            <div className={styles.detailItem}>
              <span>Academic year</span>
              <strong>
                {period.academicYear?.name || "Not specified"}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>Maximum preferences</span>
              <strong>
                {period.maxPreferences ?? maxPreferences}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>Preference start</span>
              <strong>
                {formatDate(period.preferenceStartDate)}
              </strong>
            </div>

            <div className={styles.detailItem}>
              <span>Preference deadline</span>
              <strong>
                {formatDate(period.preferenceEndDate)}
              </strong>
            </div>
          </div>

          {/* Preference Deadline Status */}
          <div className={`${styles.deadline} ${deadlineClass}`}>
            <div className={styles.deadlineIcon}>
              {isAvailable ? (
                <CheckCircle2 size={21} />
              ) : isBeforeStart ? (
                <Clock size={21} />
              ) : (
                <AlertCircle size={21} />
              )}
            </div>

            <div className={styles.deadlineContent}>
              <strong>{deadlineTitle}</strong>
              <p>{deadlineMessage}</p>

              <div className={styles.deadlineDates}>
                <span>
                  <CalendarDays size={14} />
                  Starts: {formatDate(period.preferenceStartDate)}
                </span>

                <span>
                  <CalendarDays size={14} />
                  Ends: {formatDate(period.preferenceEndDate)}
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default SelectionPeriodInfo;
