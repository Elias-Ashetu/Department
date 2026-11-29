
import { useState } from "react";

import styles from "./HeadCreationSuccess.module.css";

function HeadCreationSuccess({
  createdHead,
  employeeId,
  onAssign,
  onCreateAnother,
}) {
  const [copyMessage, setCopyMessage] = useState("");

  const user = createdHead?.user || {};
  const temporaryPassword = createdHead?.temporaryPassword || "";

  const accountInfo = [
    "DEPARTMENT HEAD ACCOUNT DETAILS",
    "------------------------------",
    `Full Name: ${user.name || "Not available"}`,
    `Email: ${user.email || "Not available"}`,
    `Username: ${user.username || "Not available"}`,
    `Employee ID: ${employeeId || "Not available"}`,
    `Temporary Password: ${temporaryPassword || "Not available"}`,
    "",
    "Please change your temporary password after your first login.",
  ].join("\n");

  const handleCopy = async (text, message) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(message);
    } catch {
      setCopyMessage("Unable to copy. Please copy the information manually.");
    }
  };

  return (
    <div className={styles.successCard}>
      <div className={styles.successHeader}>
        <div className={styles.successIcon}>✓</div>

        <div>
          <h2>Department Head Created Successfully!</h2>
          <p>
            The account has been created. Share these login
            credentials securely with the employee.
          </p>
        </div>
      </div>

      <div className={styles.credentialSection}>
        <h3>Account Information</h3>

        <div className={styles.credentialDetails}>
          <div className={styles.credentialItem}>
            <span>Full Name</span>
            <strong>{user.name || "Not available"}</strong>
          </div>

          <div className={styles.credentialItem}>
            <span>Email Address</span>
            <strong>{user.email || "Not available"}</strong>
          </div>

          <div className={styles.credentialItem}>
            <span>Username</span>
            <strong>{user.username || "Not available"}</strong>
          </div>

          <div className={styles.credentialItem}>
            <span>Employee ID</span>
            <strong>{employeeId || "Not available"}</strong>
          </div>

          <div className={styles.passwordItem}>
            <div>
              <span>Temporary Password</span>
              <strong>
                {temporaryPassword || "Not available"}
              </strong>
            </div>

            <button
              type="button"
              className={styles.copyPasswordButton}
              onClick={() =>
                handleCopy(temporaryPassword, "Password copied successfully.")
              }
              disabled={!temporaryPassword}
            >
              Copy Password
            </button>
          </div>
        </div>
      </div>

      <div className={styles.copySection}>
        <button
          type="button"
          className={styles.copyAllButton}
          onClick={() =>
            handleCopy(accountInfo, "All account information copied successfully.")
          }
        >
          <span>▣</span> Copy All Account Information
        </button>

        {copyMessage && (
          <p className={styles.copyMessage} role="status">
            {copyMessage}
          </p>
        )}
      </div>

      <div className={styles.securityNotice}>
        <strong>Security reminder</strong>
        <p>
          Share these credentials securely. The employee should
          change the temporary password after their first login.
        </p>
      </div>

      <div className={styles.actionButtons}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onCreateAnother}
        >
          Create Another Head
        </button>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={onAssign}
        >
          Continue to Assign Head
        </button>
      </div>
    </div>
  );
}

export default HeadCreationSuccess;
