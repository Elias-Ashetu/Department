
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  XCircle,
} from "lucide-react";
import styles from "./PreferenceStatus.module.css";

const STATUS_CONFIG = {
  OPEN: {
    label: "Open",
    message: "You can submit your department preferences.",
    className: "open",
    Icon: CheckCircle2,
  },
  UPCOMING: {
    label: "Upcoming",
    message: "Preference submission has not started yet.",
    className: "upcoming",
    Icon: Clock,
  },
  CLOSED: {
    label: "Closed",
    message: "The preference submission period is closed.",
    className: "closed",
    Icon: XCircle,
  },
  SUBMITTED: {
    label: "Submitted",
    message: "Your preferences have been submitted.",
    className: "submitted",
    Icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending",
    message: "Your request is awaiting review.",
    className: "pending",
    Icon: Clock,
  },
  APPROVED: {
    label: "Approved",
    message: "Your request has been approved.",
    className: "approved",
    Icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    message: "Your request was rejected.",
    className: "rejected",
    Icon: AlertCircle,
  },
  NOT_SUBMITTED: {
    label: "Not submitted",
    message: "You have not submitted your preferences yet.",
    className: "notSubmitted",
    Icon: FileText,
  },
};

function PreferenceStatus({
  status = "NOT_SUBMITTED",
  message,
  compact = false,
}) {
  const normalizedStatus = String(status).toUpperCase();

  const config = STATUS_CONFIG[normalizedStatus] || {
    label: String(status).replaceAll("_", " "),
    message: "Check your preference status for more information.",
    className: "default",
    Icon: AlertCircle,
  };

  const Icon = config.Icon;

  return (
    <div
      className={`${styles.status} ${styles[config.className]} ${
        compact ? styles.compact : ""
      }`}
      role="status"
    >
      <Icon size={compact ? 15 : 19} />

      <div>
        <strong>{config.label}</strong>
        {!compact && <p>{message || config.message}</p>}
      </div>
    </div>
  );
}

export default PreferenceStatus;
