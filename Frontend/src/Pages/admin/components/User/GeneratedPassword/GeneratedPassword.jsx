
import { useLocation, useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import AccountCredentials from "../accountCredentials/AccountCredentials.jsx";

import styles from "./GeneratedPassword.module.css";

function GeneratedPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const account = location.state?.account;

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

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <CheckCircle2 size={30} />
          </div>

          <h1>User Created Successfully!</h1>

          <p>
            The new user account has been created successfully.
          </p>
        </div>

        <div className={styles.credentialsSection}>
          <AccountCredentials
            account={account}
            password={account.temporaryPassword}
            showHeading={false}
          />
        </div>

        <div className={styles.warning}>
          <AlertCircle size={18} />

          <p>
            Securely share these credentials with the newly created user.
            The temporary password will not be available after leaving
            this page. The user must change it at their next login.
          </p>
        </div>

        <div className={styles.actions}>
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
