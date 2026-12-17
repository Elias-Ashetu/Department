
import styles from "./ConfigurationStatusBadge.module.css";

const ConfigurationStatusBadge = ({ status }) => {
  const statusLabels = {
    DRAFT: "Draft",
    PENDING_APPROVAL: "Pending Approval",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  };

  const statusClass = {
    DRAFT: styles.draft,
    PENDING_APPROVAL: styles.pending,
    APPROVED: styles.approved,
    REJECTED: styles.rejected,
  };

  return (
    <span className={`${styles.badge} ${statusClass[status] || ""}`}>
      {statusLabels[status] || status || "Unknown"}
    </span>
  );
};

export default ConfigurationStatusBadge;
