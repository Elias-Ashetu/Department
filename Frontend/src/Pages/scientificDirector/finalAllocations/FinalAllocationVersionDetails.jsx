
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  FileCheck2,
  CalendarDays,
  User,
  Users,
  CheckCircle2,
  AlertCircle,
  Building2,
  ClipboardList,
  History,
  Layers,
  Upload,
  Ban,
  X,
  AlertTriangle,
} from "lucide-react";

import {
  getFinalAllocationVersionById,
  publishFinalAllocationVersion,
  withdrawFinalAllocationVersion,
} from "../../../services/scientificDirector/finalAllocationVersionService";

import styles from "./FinalAllocationVersionDetails.module.css";

const unwrap = (response) => {
  let value = response;

  for (let i = 0; i < 3; i += 1) {
    if (value?.data !== undefined) {
      value = value.data;
    } else {
      break;
    }
  }

  return value;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatStatus = (status) =>
  status ? status.replaceAll("_", " ") : "UNKNOWN";

const getStatusClass = (status) => {
  switch (status) {
    case "PUBLISHED":
      return styles.published;
    case "APPROVED":
      return styles.approved;
    case "WITHDRAWN":
      return styles.withdrawn;
    case "SUPERSEDED":
      return styles.superseded;
    case "ALLOCATED":
      return styles.allocated;
    case "UNALLOCATED":
      return styles.unallocated;
    default:
      return styles.defaultStatus;
  }
};

const getStudentId = (allocation) =>
  allocation?.student?.universityStudentId || "—";

const getStudentGender = (allocation) =>
  allocation?.student?.gender || "—";

const getDepartmentName = (allocation) =>
  allocation?.department?.name || "—";

const getAllocationStatus = (allocation) =>
  allocation?.status ||
  (allocation?.departmentId || allocation?.department
    ? "ALLOCATED"
    : "UNALLOCATED");

function FinalAllocationVersionDetails() {
  const { versionId } = useParams();
  const navigate = useNavigate();

  const [version, setVersion] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [confirmation, setConfirmation] = useState(null);
  const [withdrawReason, setWithdrawReason] = useState("");
  const [processingAction, setProcessingAction] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadVersion = useCallback(async () => {
    if (!versionId) {
      setError("Final allocation version ID is missing.");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      setError("");

      const response = await getFinalAllocationVersionById(versionId);
      const data = unwrap(response);

      const finalVersion =
        data?.finalVersion || data?.version || data;

      if (!finalVersion?.id) {
        throw new Error(
          "Final allocation version details were not found."
        );
      }

      setVersion(finalVersion);
      setSummary(data?.summary || finalVersion?.summary || null);
    } catch (err) {
      setError(
        err.message ||
          "Unable to load final allocation version details."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [versionId]);

  useEffect(() => {
    loadVersion();
  }, [loadVersion]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setSuccessMessage("");
    await loadVersion();
  };

  const openConfirmation = (type) => {
    setActionError("");
    setWithdrawReason("");
    setConfirmation({ type });
  };

  const closeConfirmation = () => {
    if (processingAction) return;

    setConfirmation(null);
    setActionError("");
    setWithdrawReason("");
  };

  const handleConfirmAction = async () => {
    if (!confirmation || processingAction) return;

    const actionType = confirmation.type;

    if (
      actionType === "WITHDRAW" &&
      !withdrawReason.trim()
    ) {
      setActionError("Please provide a reason for withdrawing this version.");
      return;
    }

    try {
      setProcessingAction(true);
      setActionError("");
      setSuccessMessage("");

      if (actionType === "PUBLISH") {
        await publishFinalAllocationVersion(versionId);
        setSuccessMessage(
          "Final allocation version published successfully."
        );
      } else if (actionType === "WITHDRAW") {
        await withdrawFinalAllocationVersion(
          versionId,
          withdrawReason
        );
        setSuccessMessage(
          "Final allocation version withdrawn successfully."
        );
      }

      setConfirmation(null);
      setWithdrawReason("");

      await loadVersion();
    } catch (err) {
      setActionError(
        err.message || "Unable to complete this action."
      );
    } finally {
      setProcessingAction(false);
    }
  };

  const allocations = useMemo(() => {
    return Array.isArray(version?.allocations)
      ? version.allocations
      : [];
  }, [version]);

  const totalStudents =
    summary?.totalStudents ??
    version?.totalStudents ??
    allocations.length;

  const allocatedStudents =
    summary?.allocatedStudents ??
    allocations.filter(
      (allocation) =>
        getAllocationStatus(allocation) === "ALLOCATED"
    ).length;

  const unallocatedStudents =
    summary?.unallocatedStudents ??
    Math.max(
      Number(totalStudents) - Number(allocatedStudents),
      0
    );

  const selectionPeriod = version?.selectionPeriod
    ? `${version.selectionPeriod.type || "—"} · ${
        version.selectionPeriod.status || "—"
      }`
    : "—";

  const submissionNumber =
    version?.submission?.submissionNumber ??
    version?.submissionNumber ??
    "—";

  const approverName =
    version?.approver?.name ||
    version?.approvedByUser?.name ||
    version?.approverName ||
    "—";

  const publicationEvents = Array.isArray(
    version?.publicationEvents
  )
    ? version.publicationEvents
    : [];

  const canPublish = [
  "APPROVED",
  "WITHDRAWN",
  "SUSPENDED",
].includes(version?.status);

  const canWithdraw = version?.status === "PUBLISHED";

  if (loading) {
    return (
      <div className={styles.state}>
        <div className={styles.spinner} />
        <p>Loading final allocation version...</p>
      </div>
    );
  }

  if (error && !version) {
    return (
      <main className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/scientific-director/final-allocations")
          }
        >
          <ArrowLeft size={17} />
          Back to Final Allocations
        </button>

        <div className={styles.errorState}>
          <AlertCircle size={30} />
          <h2>Unable to load version</h2>
          <p>{error}</p>

          <button
            type="button"
            className={styles.retryButton}
            onClick={handleRefresh}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <button
            type="button"
            className={styles.backButton}
            onClick={() =>
              navigate("/scientific-director/final-allocations")
            }
          >
            <ArrowLeft size={17} />
            Back to Final Allocations
          </button>

          <span className={styles.eyebrow}>
            FINAL ALLOCATION MANAGEMENT
          </span>

          <div className={styles.titleRow}>
            <h1>
              Version {version?.versionNumber ?? "—"}
            </h1>

            <span
              className={`${styles.status} ${getStatusClass(
                version?.status
              )}`}
            >
              {formatStatus(version?.status)}
            </span>
          </div>

          <p>
            Inspect the official allocation records and version
            information.
          </p>
        </div>

        <div className={styles.headerActions}>
          {canPublish && (
            <button
              type="button"
              className={styles.publishButton}
              onClick={() => openConfirmation("PUBLISH")}
            >
              <Upload size={16} />
              Publish Version
            </button>
          )}

          {canWithdraw && (
            <button
              type="button"
              className={styles.withdrawButton}
              onClick={() => openConfirmation("WITHDRAW")}
            >
              <Ban size={16} />
              Withdraw Version
            </button>
          )}

          <button
            type="button"
            className={styles.refreshButton}
            onClick={handleRefresh}
            disabled={refreshing || processingAction}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spinning : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      {successMessage && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setSuccessMessage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className={styles.versionOverview}>
        <div className={styles.overviewHeading}>
          <div className={styles.overviewIcon}>
            <FileCheck2 size={22} />
          </div>

          <div>
            <h2>Version Information</h2>
            <p>
              Details about this final allocation version.
            </p>
          </div>
        </div>

        <div className={styles.infoGrid}>
          <InfoItem
            icon={<Layers size={17} />}
            label="Version Number"
            value={`Version ${version?.versionNumber ?? "—"}`}
          />

          <InfoItem
            icon={<ClipboardList size={17} />}
            label="Source Submission"
            value={`Submission #${submissionNumber}`}
          />

          <InfoItem
            icon={<CalendarDays size={17} />}
            label="Selection Period"
            value={selectionPeriod}
          />

          <InfoItem
            icon={<User size={17} />}
            label="Approved By"
            value={approverName}
          />

          <InfoItem
            icon={<CalendarDays size={17} />}
            label="Created At"
            value={formatDate(version?.createdAt)}
          />

          <InfoItem
            icon={<CheckCircle2 size={17} />}
            label="Approved At"
            value={formatDate(
              version?.approvedAt || version?.createdAt
            )}
          />
        </div>
      </section>

      <section className={styles.summaryGrid}>
        <SummaryCard
          icon={<Users size={20} />}
          label="Total Students"
          value={totalStudents}
        />

        <SummaryCard
          icon={<CheckCircle2 size={20} />}
          label="Allocated Students"
          value={allocatedStudents}
          variant="success"
        />

        <SummaryCard
          icon={<AlertCircle size={20} />}
          label="Unallocated Students"
          value={unallocatedStudents}
          variant="warning"
        />
      </section>

      <section className={styles.recordsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Student Allocation Records</h2>
            <p>
              Student placement results stored in this final version.
            </p>
          </div>

          <span className={styles.recordCount}>
            {allocations.length.toLocaleString()} records
          </span>
        </div>

        {allocations.length === 0 ? (
          <div className={styles.emptyState}>
            <Users size={30} />
            <h3>No allocation records found</h3>
            <p>
              This version does not currently contain any allocation
              records.
            </p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student ID</th>
                  <th>Gender</th>
                  <th>Department</th>
                  <th>Preference Rank</th>
                  <th>Total Score</th>
                  <th>Allocation Method</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {allocations.map((allocation, index) => {
                  const status = getAllocationStatus(allocation);

                  return (
                    <tr
                      key={
                        allocation.id ||
                        `${getStudentId(allocation)}-${index}`
                      }
                    >
                      <td>{index + 1}</td>

                      <td className={styles.studentId}>
                        {getStudentId(allocation)}
                      </td>

                      <td>{getStudentGender(allocation)}</td>

                      <td>
                        <div className={styles.departmentCell}>
                          <Building2 size={15} />
                          <span>
                            {getDepartmentName(allocation)}
                          </span>
                        </div>
                      </td>

                      <td>
                        {allocation.preferenceRank ?? "—"}
                      </td>

                      <td>
                        {allocation.totalScore ?? "—"}
                      </td>

                      <td>
                        {allocation.allocationMethod
                          ? allocation.allocationMethod.replaceAll(
                              "_",
                              " "
                            )
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`${styles.status} ${getStatusClass(
                            status
                          )}`}
                        >
                          {formatStatus(status)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={styles.historySection}>
        <div className={styles.sectionHeader}>
          <div className={styles.historyHeading}>
            <History size={19} />

            <div>
              <h2>Publication History</h2>
              <p>
                Publication and withdrawal events for this version.
              </p>
            </div>
          </div>

          <span className={styles.recordCount}>
            {publicationEvents.length} events
          </span>
        </div>

        {publicationEvents.length === 0 ? (
          <div className={styles.noHistory}>
            <History size={22} />
            <span>
              No publication events have been recorded yet.
            </span>
          </div>
        ) : (
          <div className={styles.eventList}>
            {publicationEvents.map((event, index) => (
              <div
                className={styles.eventItem}
                key={
                  event.id ||
                  `${event.eventType || event.action}-${index}`
                }
              >
                <div className={styles.eventIcon}>
                  <History size={17} />
                </div>

                <div className={styles.eventContent}>
                  <strong>
                    {formatStatus(
                      event.eventType ||
                        event.action ||
                        event.type
                    )}
                  </strong>

                  <p>
                    {event.reason ||
                      event.description ||
                      event.comment ||
                      "No additional information."}
                  </p>

                  <span>
                    {formatDate(
                      event.createdAt ||
                        event.publishedAt ||
                        event.withdrawnAt
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {confirmation && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeConfirmation();
            }
          }}
        >
          <section
            className={styles.confirmationModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
          >
            <div className={styles.modalHeader}>
              <div
                className={`${styles.modalIcon} ${
                  confirmation.type === "PUBLISH"
                    ? styles.publishModalIcon
                    : styles.withdrawModalIcon
                }`}
              >
                {confirmation.type === "PUBLISH" ? (
                  <Upload size={22} />
                ) : (
                  <AlertTriangle size={22} />
                )}
              </div>

              <button
                type="button"
                className={styles.modalClose}
                onClick={closeConfirmation}
                disabled={processingAction}
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <h2 id="confirmation-title">
              {confirmation.type === "PUBLISH"
                ? "Publish Final Allocation?"
                : "Withdraw Published Allocation?"}
            </h2>

            {confirmation.type === "PUBLISH" ? (
              <p className={styles.modalDescription}>
                You are about to publish Version{" "}
                <strong>{version?.versionNumber ?? "—"}</strong>.
                This will make this final allocation version official
                and available to students. Please verify the allocation
                records before continuing.
              </p>
            ) : (
              <>
                <p className={styles.modalDescription}>
                  You are about to withdraw the published Version{" "}
                  <strong>{version?.versionNumber ?? "—"}</strong>.
                  This will change its publication status. Provide a
                  reason for this action.
                </p>

                <label
                  className={styles.reasonLabel}
                  htmlFor="withdraw-reason"
                >
                  Withdrawal Reason <span>*</span>
                </label>

                <textarea
                  id="withdraw-reason"
                  className={styles.reasonInput}
                  value={withdrawReason}
                  onChange={(event) =>
                    setWithdrawReason(event.target.value)
                  }
                  placeholder="Explain why this allocation version must be withdrawn..."
                  rows={4}
                  disabled={processingAction}
                />
              </>
            )}

            {actionError && (
              <div className={styles.modalError}>
                <AlertCircle size={16} />
                <span>{actionError}</span>
              </div>
            )}

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={closeConfirmation}
                disabled={processingAction}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  confirmation.type === "PUBLISH"
                    ? styles.confirmPublishButton
                    : styles.confirmWithdrawButton
                }
                onClick={handleConfirmAction}
                disabled={
                  processingAction ||
                  (confirmation.type === "WITHDRAW" &&
                    !withdrawReason.trim())
                }
              >
                {processingAction ? (
                  <>
                    <RefreshCw size={16} className={styles.spinning} />
                    Processing...
                  </>
                ) : confirmation.type === "PUBLISH" ? (
                  <>
                    <Upload size={16} />
                    Confirm Publish
                  </>
                ) : (
                  <>
                    <Ban size={16} />
                    Confirm Withdrawal
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className={styles.infoItem}>
      <div className={styles.infoIcon}>{icon}</div>

      <div>
        <span>{label}</span>
        <strong>{value || "—"}</strong>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  variant = "",
}) {
  return (
    <article className={styles.summaryCard}>
      <div
        className={`${styles.summaryIcon} ${
          variant ? styles[variant] : ""
        }`}
      >
        {icon}
      </div>

      <div>
        <p>{label}</p>
        <strong>
          {Number(value || 0).toLocaleString()}
        </strong>
      </div>
    </article>
  );
}

export default FinalAllocationVersionDetails;
