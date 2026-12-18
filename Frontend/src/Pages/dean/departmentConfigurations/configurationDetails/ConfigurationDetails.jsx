
import { useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  approveDepartmentConfiguration,
  rejectDepartmentConfiguration,
} from "../../../../services/dean/departmentConfigurationService";

import styles from "./ConfigurationDetails.module.css";

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString();
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ") || "UNKNOWN";

function DetailItem({ label, value }) {
  return (
    <div className={styles.infoItem}>
      <span>{label}</span>
      <strong>{value || "Not available"}</strong>
    </div>
  );
}

function ConfigurationDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialConfiguration = location.state?.configuration;

  const [configuration, setConfiguration] = useState(
    initialConfiguration || null
  );

  const [approvedCapacity, setApprovedCapacity] = useState(
    initialConfiguration?.proposedCapacity?.toString() || ""
  );

  const [rejectionReason, setRejectionReason] = useState("");

  const [activeAction, setActiveAction] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!configuration) {
    return (
      <div className={styles.container}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/dean/department-configurations")
          }
        >
          <ArrowLeft size={17} />
          Back to Configurations
        </button>

        <div className={styles.message}>
          <AlertCircle size={22} />
          Configuration details are unavailable. Please open
          the configuration from the listing page.
        </div>
      </div>
    );
  }

  const isPending =
    configuration.status === "PENDING_APPROVAL";

  // Nested relationship data
  const department = configuration.department || {};
  const school = department.school || {};
  const campus = department.campus || {};

  const selectionPeriod = configuration.selectionPeriod || {};
  const academicYear = selectionPeriod.academicYear || {};

  const proposer = configuration.proposer || {};

  const eligibilityRequirements =
    configuration.eligibilityRequirements || [];

  // Approve configuration
  const handleApprove = async (event) => {
    event.preventDefault();

    const capacity = Number(approvedCapacity);

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setError("Approved capacity must be a positive integer.");
      return;
    }

    if (capacity > Number(configuration.proposedCapacity)) {
      setError(
        "Approved capacity cannot exceed the proposed capacity."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      // { "approvedCapacity": capacity }
      const result = await approveDepartmentConfiguration(
        configuration.id,
        capacity
      );

      setConfiguration((prev) => ({
        ...prev,
        ...result.data,
        department: prev.department,
        selectionPeriod: prev.selectionPeriod,
        proposer: prev.proposer,
      }));

      setApprovedCapacity(
        String(result.data.approvedCapacity ?? capacity)
      );

      setActiveAction("");

      setSuccess(
        result.message || "Configuration approved successfully."
      );
    } catch (err) {
      setError(
        err.message || "Failed to approve configuration."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reject configuration
  const handleReject = async (event) => {
    event.preventDefault();

    if (!rejectionReason.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result = await rejectDepartmentConfiguration(
        configuration.id,
        rejectionReason.trim()
      );

      setConfiguration((prev) => ({
        ...prev,
        ...result.data,
        department: prev.department,
        selectionPeriod: prev.selectionPeriod,
        proposer: prev.proposer,
      }));

      setRejectionReason("");
      setActiveAction("");

      setSuccess(
        result.message || "Configuration rejected successfully."
      );
    } catch (err) {
      setError(
        err.message || "Failed to reject configuration."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={() =>
              navigate("/dean/department-configurations")
            }
          >
            <ArrowLeft size={17} />
            Back to Configurations
          </button>

          <h2>Configuration Details</h2>

          <p>
            Review department selection configuration
            before making an approval decision.
          </p>
        </div>

        <span
          className={`${styles.status} ${
            styles[configuration.status]
          }`}
        >
          {formatStatus(configuration.status)}
        </span>
      </div>

      {/* Feedback */}
      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Configuration Information */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <Building2 size={19} />
          <h3>Configuration Information</h3>
        </div>

        <div className={styles.informationGrid}>
          <DetailItem
            label="Department"
            value={
              department.name
                ? `${department.name} (${department.code || "No code"})`
                : null
            }
          />

          <DetailItem
            label="School"
            value={school.name}
          />

          <DetailItem
            label="Campus"
            value={
              campus.name
                ? `${campus.name} (${campus.code || "No code"})`
                : null
            }
          />

          <DetailItem
            label="Selection Period"
            value={selectionPeriod.name}
          />

          <DetailItem
            label="Academic Year"
            value={academicYear.name}
          />

          <DetailItem
            label="Proposed By"
            value={proposer.name}
          />

          <DetailItem
            label="Proposer Email"
            value={proposer.email}
          />

          <DetailItem
            label="Created Date"
            value={formatDate(configuration.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDate(configuration.updatedAt)}
          />
        </div>
      </section>

      {/* Capacity Information */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <Users size={19} />
          <h3>Capacity and Quota</h3>
        </div>

        <div className={styles.capacityGrid}>
          <div className={styles.capacityItem}>
            <span>Proposed Capacity</span>
            <strong>
              {configuration.proposedCapacity ?? "—"}
            </strong>
          </div>

          <div className={styles.capacityItem}>
            <span>Approved Capacity</span>
            <strong>
              {configuration.approvedCapacity ?? "Not approved"}
            </strong>
          </div>

          <div className={styles.capacityItem}>
            <span>Female Quota</span>
            <strong>
              {configuration.femaleQuotaPercentage != null
                ? `${configuration.femaleQuotaPercentage}%`
                : "—"}
            </strong>
          </div>
        </div>
      </section>

      {/* Eligibility Requirements */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          <CheckCircle2 size={19} />
          <h3>Eligibility Requirements</h3>
        </div>

        {eligibilityRequirements.length === 0 ? (
          <p className={styles.emptyText}>
            No eligibility requirements are available in the
            returned configuration data.
          </p>
        ) : (
          <div className={styles.requirementsList}>
            {eligibilityRequirements.map((requirement, index) => (
              <div
                key={requirement.id || index}
                className={styles.requirementItem}
              >
                {typeof requirement === "string"
                  ? requirement
                  : requirement.name ||
                    requirement.description ||
                    JSON.stringify(requirement)}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Approval and Rejection */}
      {isPending && (
        <section className={styles.section}>
          <div className={styles.sectionTitle}>
            <CalendarDays size={19} />
            <h3>Review Decision</h3>
          </div>

          <div className={styles.actionButtons}>
            <button
              type="button"
              className={styles.approveButton}
              onClick={() => {
                setActiveAction(
                  activeAction === "approve" ? "" : "approve"
                );
                setError("");
              }}
              disabled={loading}
            >
              <CheckCircle2 size={17} />
              Approve Configuration
            </button>

            <button
              type="button"
              className={styles.rejectButton}
              onClick={() => {
                setActiveAction(
                  activeAction === "reject" ? "" : "reject"
                );
                setError("");
              }}
              disabled={loading}
            >
              <XCircle size={17} />
              Reject Configuration
            </button>
          </div>

          {/* Approval Form */}
          {activeAction === "approve" && (
            <form
              className={styles.actionForm}
              onSubmit={handleApprove}
            >
              <h4>Approve Configuration</h4>

              <p>
                Proposed capacity:{" "}
                <strong>
                  {configuration.proposedCapacity}
                </strong>
              </p>

              <label htmlFor="approvedCapacity">
                Final Approved Capacity
              </label>

              <input
                id="approvedCapacity"
                type="number"
                min="1"
                max={configuration.proposedCapacity}
                step="1"
                value={approvedCapacity}
                onChange={(event) =>
                  setApprovedCapacity(event.target.value)
                }
                required
              />

              <div className={styles.formButtons}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setActiveAction("")}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.approveButton}
                  disabled={loading}
                >
                  {loading ? (
                    <LoaderCircle size={17} />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                  Confirm Approval
                </button>
              </div>
            </form>
          )}

          {/* Rejection Form */}
          {activeAction === "reject" && (
            <form
              className={styles.actionForm}
              onSubmit={handleReject}
            >
              <h4>Reject Configuration</h4>

              <p>
                Explain why this configuration is being rejected.
                The reason is required.
              </p>

              <label htmlFor="rejectionReason">
                Rejection Reason
              </label>

              <textarea
                id="rejectionReason"
                rows="4"
                value={rejectionReason}
                onChange={(event) =>
                  setRejectionReason(event.target.value)
                }
                placeholder="Enter the reason for rejection..."
                required
              />

              <div className={styles.formButtons}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setActiveAction("")}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.rejectButton}
                  disabled={loading || !rejectionReason.trim()}
                >
                  {loading ? (
                    <LoaderCircle size={17} />
                  ) : (
                    <XCircle size={17} />
                  )}
                  Confirm Rejection
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {!isPending && (
        <div className={styles.readOnlyMessage}>
          <AlertCircle size={18} />
          This configuration is not awaiting approval.
          Review actions are unavailable.
        </div>
      )}
    </div>
  );
}

export default ConfigurationDetails;
