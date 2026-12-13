
import {
  UserRound,
  Hash,
  CalendarDays,
} from "lucide-react";

import styles from "./StudentProfileHeader.module.css";

const StudentProfileHeader = ({ student }) => {
  const user = student?.user || {};
  const isActive = user.isActive;

  const statusClass =
    typeof isActive !== "boolean"
      ? styles.unknown
      : isActive
        ? styles.active
        : styles.inactive;

  const statusLabel =
    typeof isActive !== "boolean"
      ? "Unknown"
      : isActive
        ? "Active"
        : "Inactive";

  return (
    <section className={styles.profileCard}>
      <div className={styles.avatar}>
        <UserRound size={32} />
      </div>

      <div className={styles.profileInfo}>
        <h2>{user.name || "N/A"}</h2>

        <div className={styles.profileMeta}>
          <span>
            <Hash size={15} />
            {student?.universityStudentId || "N/A"}
          </span>

          <span>
            <CalendarDays size={15} />
            Enrollment Year: {student?.enrollmentYear || "N/A"}
          </span>
        </div>
      </div>

      <span className={`${styles.status} ${statusClass}`}>
        {statusLabel}
      </span>
    </section>
  );
};

export default StudentProfileHeader;
