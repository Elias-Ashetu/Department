
import { useState } from "react";

import {
  KeyRound,
  Copy,
  Clock,
  LoaderCircle,
  AlertCircle,
  Check,
} from "lucide-react";

import {
  getStudentTemporaryPassword,
} from "../../../../../services/coordinator/coordinatorServices";

import styles from "./TemporaryPassword.module.css";

const TemporaryPassword = ({ userId }) => {
  const [credential, setCredential] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGetTemporaryPassword = async () => {
    try {
      setLoading(true);
      setError("");
      setCredential(null);
      setShowPassword(false);
      setCopied(false);

      const result = await getStudentTemporaryPassword(userId);

      setCredential(result);
    } catch (err) {
      setError(
        err.message || "Failed to retrieve temporary password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPassword = async () => {
    if (!credential?.temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(
        credential.temporaryPassword
      );

      setCopied(true);
    } catch {
      setError(
        "Unable to copy password. Please copy it manually."
      );
    }
  };

  return (
    <section className={styles.section}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <div className={styles.headingIcon}>
          <KeyRound size={21} />
        </div>

        <div>
          <h2>Temporary Password</h2>
          <p>
            Retrieve a valid pending temporary password for this student.
          </p>
        </div>
      </div>

      {/* Retrieve Password */}
      {!credential ? (
        <div className={styles.passwordAction}>
          <button
            type="button"
            className={styles.getPasswordButton}
            onClick={handleGetTemporaryPassword}
            disabled={loading || !userId}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={17}
                  className={styles.spinner}
                />
                Retrieving...
              </>
            ) : (
              <>
                <KeyRound size={17} />
                Get Temporary Password
              </>
            )}
          </button>

          <p className={styles.hint}>
            This retrieves the student's valid pending credential.
          </p>
        </div>
      ) : (
        /* Password Result */
        <div className={styles.passwordResult}>
          <div className={styles.credentialStatus}>
            <span className={styles.statusDot} />
            Credential: {credential.credentialStatus || "Unknown"}
          </div>

          <label htmlFor="temporary-password">
            Temporary Password
          </label>

          <div className={styles.passwordInput}>
            <input
              id="temporary-password"
              type={showPassword ? "text" : "password"}
              value={credential.temporaryPassword || ""}
              readOnly
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>

            <button
              type="button"
              onClick={handleCopyPassword}
              title="Copy password"
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className={styles.expiry}>
            <Clock size={15} />

            <span>
              Expires:{" "}
              {credential.expiresAt
                ? new Date(credential.expiresAt).toLocaleString()
                : "Not available"}
            </span>
          </div>

          <button
            type="button"
            className={styles.retrieveAgain}
            onClick={handleGetTemporaryPassword}
            disabled={loading}
          >
            Retrieve again
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className={styles.error}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}
    </section>
  );
};

export default TemporaryPassword;
