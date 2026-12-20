
import {
  UserRound,
  Hash,
  User,
  CalendarDays,
  MapPin,
  Mail,
  AtSign,
} from "lucide-react";

import styles from "./StudentPersonalInformation.module.css";

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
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

const StudentPersonalInformation = ({ student }) => {
  const user = student?.user || {};

  const details = [
    {
      label: "Full Name",
      value: user.name,
      icon: UserRound,
    },
    {
      label: "University Student ID",
      value: student?.universityStudentId,
      icon: Hash,
    },
    {
      label: "Gender",
      value: student?.gender,
      icon: User,
    },
    {
      label: "Enrollment Year",
      value: student?.enrollmentYear,
      icon: CalendarDays,
    },
    {
      label: "Region",
      value: student?.region?.name,
      icon: MapPin,
    },
    {
      label: "Region Code",
      value: student?.region?.code,
      icon: MapPin,
    },
    {
      label: "Email Address",
      value: user.email,
      icon: Mail,
    },
    {
      label: "Email Type",
      value: student?.emailType,
      icon: AtSign,
    },
  ];

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div>
          <h2>Personal and Registration Information</h2>
          <p>Student identity and registration details</p>
        </div>
      </div>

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
    </section>
  );
};

export default StudentPersonalInformation;
