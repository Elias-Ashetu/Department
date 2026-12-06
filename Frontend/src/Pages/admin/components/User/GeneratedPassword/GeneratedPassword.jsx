
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  AlertCircle,
  User,
  IdCard,
  Mail,
  AtSign,
  ShieldCheck,
  KeyRound,
  Copy,
  Check,
  Printer,
  ArrowLeft,
} from "lucide-react";

import styles from "./GeneratedPassword.module.css";

function GeneratedPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const account = location.state?.account;
  const [copied, setCopied] = useState(false);

  if (!account) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.missingIcon}>
            <AlertCircle size={28} />
          </div>

          <h2>Account Information Not Found</h2>
          <p>Please create a user account first.</p>

          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate("/admin/users")}
          >
            <ArrowLeft size={17} />
            Back to Users
          </button>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    const text = `Name: ${account.name}
Employee ID: ${account.employeeId || "-"}
Email: ${account.email}
Username: ${account.username}
Role: ${account.role}
Account Status: ${account.isActive ? "Active" : "Inactive"}
Temporary Password: ${account.temporaryPassword}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      alert("Unable to copy credentials.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const details = [
    { label: "Full Name", value: account.name, icon: User },
    { label: "Employee ID", value: account.employeeId || "-", icon: IdCard },
    { label: "Email", value: account.email, icon: Mail },
    { label: "Username", value: account.username, icon: AtSign },
    { label: "Role", value: account.role, icon: ShieldCheck },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <CheckCircle2 size={34} />
          </div>

          <h2>User Created Successfully!</h2>

          <p className={styles.subtitle}>
            The new account has been created successfully.
          </p>
        </div>

        <div className={styles.printArea}>
          <div className={styles.universityHeader}>
            <h3>Wollega University</h3>
            <h4>New User Account Information</h4>
          </div>

          <div className={styles.details}>
            {details.map(({ label, value, icon: Icon }) => (
              <div className={styles.detailRow} key={label}>
                <span className={styles.detailLabel}>
                  <Icon size={16} />
                  {label}
                </span>

                <strong>{value || "-"}</strong>
              </div>
            ))}

            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>
                <CheckCircle2 size={16} />
                Account Status
              </span>

              <span
                className={
                  account.isActive
                    ? styles.activeStatus
                    : styles.inactiveStatus
                }
              >
                {account.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          <div className={styles.password}>
            <label>
              <KeyRound size={17} />
              Generated Temporary Password
            </label>

            <div className={styles.passwordField}>
              <input
                type="text"
                value={account.temporaryPassword || ""}
                readOnly
                aria-label="Generated temporary password"
              />
            </div>
          </div>
        </div>

        <div className={styles.warning}>
          <AlertCircle size={19} />
          <p>
            Copy and securely share these credentials with the newly
            created user. The temporary password will not be available
            after leaving this page.
          </p>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.printButton}
            onClick={handlePrint}
          >
            <Printer size={17} />
            Print Information
          </button>

          <button
            type="button"
            className={styles.copyButton}
            onClick={handleCopy}
            disabled={!account.temporaryPassword}
            aria-live="polite"
          >
            {copied ? (
              <>
                <Check size={17} />
                Copied!
              </>
            ) : (
              <>
                <Copy size={17} />
                Copy Credentials
              </>
            )}
          </button>

          <button
            type="button"
            className={styles.closeButton}
            onClick={() =>
              navigate("/admin/users", {
                state: { refreshUsers: true },
              })
            }
          >
            <ArrowLeft size={17} />
            Back to Users
          </button>
        </div>
      </div>
    </div>
  );
}

export default GeneratedPassword;
