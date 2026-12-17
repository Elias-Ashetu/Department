
import {
  CalendarDays,
  Send,
  Eye,
} from "lucide-react";

import ConfigurationStatusBadge from
  "../configurationStatusBadge/ConfigurationStatusBadge";

import styles from "./ConfigurationTable.module.css";

const ConfigurationTable = ({
  configurations = [],
  loading,
  onSubmit,
  submittingId,
  onView,
}) => {
  if (loading) {
    return (
      <div className={styles.state}>
        Loading configurations...
      </div>
    );
  }

  if (!configurations.length) {
    return (
      <div className={styles.emptyState}>
        <CalendarDays size={30} />
        <h3>No configurations found</h3>
        <p>
          There are no configurations matching your selected filters.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Selection Period</th>
            <th>Proposed</th>
            <th>Approved</th>
            <th>Female Quota</th>
            <th>Status</th>
            <th className={styles.actionsHeading}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {configurations.map((configuration) => (
            <tr key={configuration.id}>
              <td className={styles.periodCell}>
                <strong>
                  {configuration.selectionPeriod?.name ||
                    configuration.selectionPeriodName ||
                    configuration.selectionPeriodId ||
                    "—"}
                </strong>
              </td>

              <td className={styles.numberCell}>
                {configuration.proposedCapacity ?? "—"}
              </td>

              <td className={styles.numberCell}>
                {configuration.approvedCapacity ?? "—"}
              </td>

              <td className={styles.numberCell}>
                {configuration.femaleQuotaPercentage != null
                  ? `${configuration.femaleQuotaPercentage}%`
                  : "—"}
              </td>

              <td>
                <ConfigurationStatusBadge
                  status={configuration.status}
                />
              </td>

              <td>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.viewButton}
                    onClick={() => onView?.(configuration)}
                    title="View configuration details"
                    aria-label="View configuration details"
                  >
                    <Eye size={16} />
                  </button>

                  {configuration.status === "DRAFT" && (
                    <button
                      type="button"
                      className={styles.submitButton}
                      onClick={() => onSubmit?.(configuration)}
                      disabled={submittingId === configuration.id}
                      title="Submit configuration"
                      aria-label="Submit configuration"
                    >
                      <Send size={15} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ConfigurationTable;
