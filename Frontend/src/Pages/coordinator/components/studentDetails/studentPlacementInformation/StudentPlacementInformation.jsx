
import {
  Building2,
  GraduationCap,
  CalendarDays,
  CheckCircle2,
  Clock,
} from "lucide-react";

import styles from "./StudentPlacementInformation.module.css";

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not assigned";
  }

  return value;
};

const DetailItem = ({ icon: Icon, label, value }) => (
  <div className={styles.detailItem}>
    <div className={styles.detailIcon}>
      <Icon size={18} />
    </div>

    <div className={styles.detailContent}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{formatValue(value)}</span>
    </div>
  </div>
);

const StudentPlacementInformation = ({ student }) => {
  const placement = student?.placement || null;

  const details = [
    {
      label: "Assigned Campus",
      value: placement?.campus?.name,
      icon: Building2,
    },
    {
      label: "Assigned School",
      value: placement?.school?.name,
      icon: GraduationCap,
    },
    {
      label: "Assigned Department",
      value: placement?.department?.name,
      icon: Building2,
    },
    {
      label: "Academic Year",
      value: placement?.academicYear?.name,
      icon: CalendarDays,
    },
  ];

  const status = placement?.status;

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div>
          <h2>Placement Information</h2>
          <p>Student department allocation and placement details</p>
        </div>

        <span
          className={`${styles.status} ${
            status ? styles.assigned : styles.pending
          }`}
        >
          {status || "Not assigned"}
        </span>
      </div>

      {placement ? (
        <div className={styles.detailsGrid}>
          {details.map((item) => (
            <DetailItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              value={item.value}
            />
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Clock size={22} />
          </div>

          <div>
            <h3>Placement information unavailable</h3>
            <p>
              No placement record is currently available for this student.
              Placement details will appear here once the student is allocated
              to a department.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default StudentPlacementInformation;
