
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import styles from "./PeriodHeader.module.css";

const SelectionPeriodHeader = () => {
  return (
    <div className={styles.pageHeader}>
      <div>
        <div className={styles.breadcrumb}>
          Scientific Director <span>/</span> Selection Periods
        </div>

        <h1>Selection Periods</h1>

        <p>
          Manage student department selection periods and their
          schedules.
        </p>
      </div>

      <Link
        to="/scientific-director/selection-periods/create"
        className={styles.createButton}
      >
        <Plus size={18} />
        <span>Create Selection Period</span>
      </Link>
    </div>
  );
};

export default SelectionPeriodHeader;
