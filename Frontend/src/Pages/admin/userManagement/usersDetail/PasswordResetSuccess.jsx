import { useLocation, useNavigate } from "react-router-dom";

import {
  CheckCircle,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import AccountCredentials from "../../components/User/accountCredentials/AccountCredentials.jsx";

import styles from "./PasswordResetSuccess.module.css";

function PasswordResetSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  const account = location.state?.account;
  const temporaryPassword = location.state?.temporaryPassword;

  if (!account || !temporaryPassword) {
    return (
      <div className={styles.errorContainer}>
        <AlertCircle size={24} />
        <h2>Credentials Not Available</h2>
        <p>
          Password reset information is unavailable. Please return to
          the user details page.
        </p>

        <button onClick={() => navigate("/admin/users")}>
          <ArrowLeft size={17} />
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.successHeader}>
          <div className={styles.successIcon}>
            <CheckCircle size={34} />
          </div>

          <h1>Password Reset Successfully</h1>

          <p>
            A new temporary password has been generated for{" "}
            <strong>{account.name}</strong>.
            The user must change this password at their next login.
          </p>
        </div>

        <div className={styles.credentialsCard}>
          <AccountCredentials
            account={account}
            password={temporaryPassword}
            title="New Account Credentials"
            description="Copy, print, or download the user's account information and new temporary password."
          />
        </div>

        <div className={styles.actions}>
          <button
            className={styles.backButton}
            onClick={() =>
              navigate(`/admin/users/${account.id}`)
            }
          >
            <ArrowLeft size={17} />
            Back to User Details
          </button>
        </div>

        <div className={styles.warning}>
          <AlertCircle size={18} />
          <p>
            For security, share the temporary password only with the
            intended account holder.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PasswordResetSuccess;