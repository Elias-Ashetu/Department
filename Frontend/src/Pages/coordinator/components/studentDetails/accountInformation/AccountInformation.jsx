
import {
  UserRound,
  Mail,
  ShieldCheck,
  KeyRound,
} from "lucide-react";

import styles from "./AccountInformation.module.css";

const DetailItem = ({ label, value, icon: Icon }) => {
  return (
    <div className={styles.detailItem}>
      <div className={styles.detailIcon}>
        <Icon size={17} />
      </div>

      <div className={styles.detailContent}>
        <span>{label}</span>
        <strong>{value ?? "N/A"}</strong>
      </div>
    </div>
  );
};

const AccountInformation = ({ user }) => {
  const accountStatus =
    typeof user?.isActive === "boolean"
      ? user.isActive
        ? "ACTIVE"
        : "INACTIVE"
      : "UNKNOWN";

  const passwordChangeRequired =
    typeof user?.mustChangePassword === "boolean"
      ? user.mustChangePassword
        ? "Yes"
        : "No"
      : "N/A";

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.headingIcon}>
          <ShieldCheck size={21} />
        </div>

        <div>
          <h2>Account Information</h2>
          <p>Student login and account security information.</p>
        </div>
      </div>

      <div className={styles.detailsGrid}>
        <DetailItem
          label="Username"
          value={user?.username}
          icon={UserRound}
        />

        <DetailItem
          label="Account Email"
          value={user?.email}
          icon={Mail}
        />

        <DetailItem
          label="Account Status"
          value={accountStatus}
          icon={ShieldCheck}
        />

        <DetailItem
          label="Password Change Required"
          value={passwordChangeRequired}
          icon={KeyRound}
        />
      </div>
    </section>
  );
};

export default AccountInformation;
