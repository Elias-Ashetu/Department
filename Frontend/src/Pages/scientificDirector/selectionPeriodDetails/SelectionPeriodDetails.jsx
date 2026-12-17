
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  LoaderCircle,
  RefreshCw,
  XCircle,
  AlertCircle,
  Pencil,
  Send,
  Play,
  Square,
  Flag,
  Ban,
} from "lucide-react";

import {
  getSelectionPeriodById,
  publishSelectionPeriod,
  openSelectionPeriod,
  closeSelectionPeriod,
  completeSelectionPeriod,
  cancelSelectionPeriod,
} from "../../../services/scientificDirector/selectionPeriodService";

import styles from "./SelectionPeriodDetails.module.css";

const STATUS_CONFIG = {
  DRAFT: { label: "Draft", className: "draft" },
  UPCOMING: { label: "Upcoming", className: "upcoming" },
  OPEN: { label: "Open", className: "open" },
  CLOSED: { label: "Closed", className: "closed" },
  COMPLETED: { label: "Completed", className: "completed" },
  CANCELLED: { label: "Cancelled", className: "cancelled" },
};

const TYPE_LABELS = {
  REGULAR: "Regular",
  ADDITIONAL: "Additional",
  SPECIAL: "Special",
};

const ACTIONS = {
  publish: {
    label: "Publish Period",
    description:
      "This will publish the selection period and move it to the Upcoming status.",
    buttonLabel: "Publish",
    icon: Send,
    service: publishSelectionPeriod,
  },
  open: {
    label: "Open Period",
    description:
      "This will open the selection period so students can begin submitting their preferences. The backend will check the required department capacity approvals.",
    buttonLabel: "Open Period",
    icon: Play,
    service: openSelectionPeriod,
  },
  close: {
    label: "Close Period",
    description:
      "This will close the selection period and prevent further preference submissions.",
    buttonLabel: "Close Period",
    icon: Square,
    service: closeSelectionPeriod,
  },
  complete: {
    label: "Complete Period",
    description:
      "This will mark the selection period as completed. Make sure all required activities have finished.",
    buttonLabel: "Complete Period",
    icon: Flag,
    service: completeSelectionPeriod,
  },
  cancel: {
    label: "Cancel Period",
    description:
      "This will cancel the selection period. This action changes its status to Cancelled.",
    buttonLabel: "Cancel Period",
    icon: Ban,
  },
};

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatNumber = (value) => {
  if (value === undefined || value === null || value === "") {
    return "Not specified";
  }

  return value;
};

const getPeriodFromResponse = (result) =>
  result?.data?.data ?? result?.data ?? result;

const SelectionPeriodDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [period, setPeriod] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState(null);

  const loadPeriod = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const result = await getSelectionPeriodById(id);
        const periodData = getPeriodFromResponse(result);

        if (!periodData || !periodData.id) {
          throw new Error("Selection period information could not be found.");
        }

        setPeriod(periodData);
      } catch (err) {
        setError(err.message || "Failed to load selection period.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id]
  );

  useEffect(() => {
    loadPeriod();
  }, [loadPeriod]);

  const handleAction = async () => {
    if (!confirmationAction || !period) return;

    const action = confirmationAction;
    const actionConfig = ACTIONS[action];

    if (!actionConfig) return;

    try {
      setProcessing(true);
      setActionError("");
      setSuccessMessage("");

      if (action === "cancel") {
        await cancelSelectionPeriod(period.id);
      } else {
        await actionConfig.service(period.id);
      }

      setConfirmationAction(null);
      setSuccessMessage(
        `Selection period successfully ${action === "publish" ? "published" : `${action}ed`}.`
      );

      await loadPeriod(true);
    } catch (err) {
      setActionError(
        err.message ||
          "The requested action could not be completed. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  const status = period?.status || "";
  const statusConfig = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    className: "unknown",
  };

  const availableActions = {
    DRAFT: ["publish", "cancel"],
    UPCOMING: ["open", "cancel"],
    OPEN: ["close", "cancel"],
    CLOSED: ["complete", "cancel"],
    COMPLETED: [],
    CANCELLED: [],
  }[status] || [];

  const showEdit = ["DRAFT", "UPCOMING"].includes(status);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>
          <LoaderCircle className={styles.spinner} size={30} />
          <p>Loading selection period...</p>
        </div>
      </div>
    );
  }

  if (error && !period) {
    return (
      <div className={styles.page}>
        <Link
          to="/scientific-director/selection-periods"
          className={styles.backLink}
        >
          <ArrowLeft size={17} />
          Back to Selection Periods
        </Link>

        <div className={styles.errorState}>
          <AlertCircle size={30} />
          <h2>Unable to load selection period</h2>
          <p>{error}</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => loadPeriod()}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link
          to="/scientific-director/selection-periods"
          className={styles.backLink}
        >
          <ArrowLeft size={17} />
          Back to Selection Periods
        </Link>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => loadPeriod(true)}
          disabled={refreshing || processing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      <section className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.eyebrow}>
            <CalendarDays size={16} />
            Selection Period
          </div>

          <h1>{period.name}</h1>

          <p>
            {period.description ||
              "Manage and monitor this student department selection period."}
          </p>

          <div className={styles.headerMeta}>
            <span>
              <GraduationCap size={16} />
              {period.academicYear?.name || "Academic year not specified"}
            </span>

            <span>
              <FileText size={16} />
              {TYPE_LABELS[period.type] || period.type}
            </span>

            <span className={`${styles.status} ${styles[statusConfig.className]}`}>
              {statusConfig.label}
            </span>
          </div>
        </div>

        {showEdit && (
          <Link
            to={`/scientific-director/selection-periods/${period.id}/edit`}
            className={styles.editButton}
          >
            <Pencil size={16} />
            Edit Period
          </Link>
        )}
      </section>

      {successMessage && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      {actionError && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{actionError}</span>
        </div>
      )}

      <section className={styles.actionSection}>
        <div>
          <h2>Period Actions</h2>
          <p>Manage the current status of this selection period.</p>
        </div>

        <div className={styles.actionButtons}>
          {availableActions.map((action) => {
            const config = ACTIONS[action];
            const Icon = config.icon;

            return (
              <button
                key={action}
                type="button"
                className={
                  action === "cancel"
                    ? styles.cancelButton
                    : styles.primaryButton
                }
                onClick={() => {
                  setActionError("");
                  setSuccessMessage("");
                  setConfirmationAction(action);
                }}
                disabled={processing}
              >
                <Icon size={16} />
                {config.buttonLabel}
              </button>
            );
          })}

          {availableActions.length === 0 && (
            <span className={styles.noActions}>
              No further actions are available for this period.
            </span>
          )}
        </div>
      </section>

      {confirmationAction && (
        <section className={styles.confirmationPanel}>
          <div className={styles.confirmationIcon}>
            <AlertCircle size={21} />
          </div>

          <div className={styles.confirmationContent}>
            <h3>{ACTIONS[confirmationAction].label}</h3>
            <p>{ACTIONS[confirmationAction].description}</p>

            <div className={styles.confirmationButtons}>
              <button
                type="button"
                className={styles.confirmButton}
                onClick={handleAction}
                disabled={processing}
              >
                {processing ? (
                  <LoaderCircle size={16} className={styles.spinning} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                {processing ? "Processing..." : "Confirm"}
              </button>

              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setConfirmationAction(null)}
                disabled={processing}
              >
                Keep Current Status
              </button>
            </div>
          </div>
        </section>
      )}

      <div className={styles.contentGrid}>
        <section className={styles.infoSection}>
          <div className={styles.sectionHeading}>
            <CalendarDays size={19} />
            <div>
              <h2>Preference Schedule</h2>
              <p>Student preference submission dates</p>
            </div>
          </div>

          <div className={styles.dateGrid}>
            <div className={styles.detailItem}>
              <span>Preference Start</span>
              <strong>{formatDate(period.preferenceStartDate)}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Preference End</span>
              <strong>{formatDate(period.preferenceEndDate)}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Late Preference Start</span>
              <strong>{formatDate(period.latePreferenceStartDate)}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Late Preference End</span>
              <strong>{formatDate(period.latePreferenceEndDate)}</strong>
            </div>
          </div>
        </section>

        <section className={styles.infoSection}>
          <div className={styles.sectionHeading}>
            <Clock size={19} />
            <div>
              <h2>Reconsideration Schedule</h2>
              <p>Dates for the reconsideration process</p>
            </div>
          </div>

          <div className={styles.dateGrid}>
            <div className={styles.detailItem}>
              <span>Reconsideration Start</span>
              <strong>{formatDate(period.reconsiderationStartDate)}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>Reconsideration End</span>
              <strong>{formatDate(period.reconsiderationEndDate)}</strong>
            </div>
          </div>
        </section>

        <section className={styles.infoSection}>
          <div className={styles.sectionHeading}>
            <GraduationCap size={19} />
            <div>
              <h2>Selection Rules</h2>
              <p>Rules configured for this selection period</p>
            </div>
          </div>

          <div className={styles.rulesGrid}>
            <div className={styles.ruleItem}>
              <span>Maximum Preferences</span>
              <strong>{formatNumber(period.maxPreferences)}</strong>
            </div>

            <div className={styles.ruleItem}>
              <span>Maximum Preference Updates</span>
              <strong>{formatNumber(period.maxPreferenceUpdates)}</strong>
            </div>

            <div className={styles.ruleItem}>
              <span>Required GPA Stage</span>
              <strong>{period.requiredGpaStage || "Not specified"}</strong>
            </div>
          </div>
        </section>

        <section className={styles.infoSection}>
          <div className={styles.sectionHeading}>
            <FileText size={19} />
            <div>
              <h2>Period Information</h2>
              <p>General information about this record</p>
            </div>
          </div>

          <div className={styles.rulesGrid}>
            <div className={styles.ruleItem}>
              <span>Period ID</span>
              <strong className={styles.idValue}>{period.id}</strong>
            </div>

            <div className={styles.ruleItem}>
              <span>Period Type</span>
              <strong>{TYPE_LABELS[period.type] || period.type}</strong>
            </div>

            <div className={styles.ruleItem}>
              <span>Academic Year</span>
              <strong>{period.academicYear?.name || "Not specified"}</strong>
            </div>

            <div className={styles.ruleItem}>
              <span>Current Status</span>
              <strong>{statusConfig.label}</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SelectionPeriodDetails;
