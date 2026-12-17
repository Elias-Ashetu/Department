
import styles from "./periodStatusBadge.module.css";

const STATUS_CONFIG = {
  DRAFT: {
    label: "Draft",
    className: styles.draft,
  },

  UPCOMING: {
    label: "Upcoming",
    className: styles.upcoming,
  },

  OPEN: {
    label: "Open",
    className: styles.open,
  },

  CLOSED: {
    label: "Closed",
    className: styles.closed,
  },

  COMPLETED: {
    label: "Completed",
    className: styles.completed,
  },

  CANCELLED: {
    label: "Cancelled",
    className: styles.cancelled,
  },
};

const SelectionPeriodStatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    className: "",
  };

  return (
    <span
      className={`${styles.statusBadge} ${config.className}`}
    >
      {config.label}
    </span>
  );
};

export default SelectionPeriodStatusBadge;
