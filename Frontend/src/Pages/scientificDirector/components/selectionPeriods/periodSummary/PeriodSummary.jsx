
import {
  CalendarDays,
  ClipboardList,
} from "lucide-react";

import styles from "./PeriodSummary.module.css";

const SelectionPeriodSummary = ({ periods = [] }) => {
  const totalPeriods = periods.length;

  const openPeriods = periods.filter(
    (period) => period.status === "OPEN"
  ).length;

  return (
    <div className={styles.summary}>
      <div className={styles.summaryItem}>
        <div className={styles.summaryIcon}>
          <ClipboardList size={20} />
        </div>

        <div>
          <span>Total Periods</span>
          <strong>{totalPeriods}</strong>
        </div>
      </div>

      <div className={styles.summaryItem}>
        <div className={`${styles.summaryIcon} ${styles.activeIcon}`}>
          <CalendarDays size={20} />
        </div>

        <div>
          <span>Open Periods</span>
          <strong>{openPeriods}</strong>
        </div>
      </div>
    </div>
  );
};

export default SelectionPeriodSummary;
