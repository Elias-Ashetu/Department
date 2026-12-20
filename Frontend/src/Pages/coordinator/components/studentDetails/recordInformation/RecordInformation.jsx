
import {
  Hash,
  CalendarDays,
  Clock,
} from "lucide-react";

import styles from "./RecordInformation.module.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const RecordItem = ({ icon: Icon, label, value }) => (
  <div className={styles.item}>
    <div className={styles.icon}>
      <Icon size={18} />
    </div>

    <div className={styles.content}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value || "Not available"}</span>
    </div>
  </div>
);

const RecordInformation = ({ student }) => {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <Hash size={20} />
        </div>

        <div>
          <h2>Record Information</h2>
          <p>System record details and timestamps</p>
        </div>
      </div>

      <div className={styles.grid}>
        <RecordItem
          icon={Hash}
          label="Student Record ID"
          value={student?.id}
        />

        <RecordItem
          icon={CalendarDays}
          label="Registration Date"
          value={formatDate(student?.createdAt)}
        />

        <RecordItem
          icon={Clock}
          label="Last Updated"
          value={formatDate(student?.updatedAt)}
        />
      </div>
    </section>
  );
};

export default RecordInformation;
