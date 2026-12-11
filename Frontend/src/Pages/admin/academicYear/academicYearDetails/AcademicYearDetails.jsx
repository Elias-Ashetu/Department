
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

import {
  ArrowLeft,
  Pencil,
  CalendarDays,
  CheckCircle,
  Clock,
  Users,
  AlertCircle,
  LoaderCircle,
  Check,
  X,
  GraduationCap,
} from "lucide-react";

import {
  getAcademicYearById,
  updateAcademicYearStatus,
  setCurrentAcademicYear,
} from "../../../../services/admin/academicYearService.js";

import styles from "./AcademicYearDetails.module.css";

function AcademicYearDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [academicYear, setAcademicYear] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [confirmationAction, setConfirmationAction] = useState(null);

  const fetchAcademicYear = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const result = await getAcademicYearById(id);
      setAcademicYear(result);
    } catch (err) {
      setError(err.message || "Failed to load academic year details.");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAcademicYear();
  }, [fetchAcademicYear]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    const statusNames = {
      ACTIVE: "Active",
      UPCOMING: "Upcoming",
      COMPLETED: "Completed",
    };

    return statusNames[status] || status || "Unknown";
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "ACTIVE":
        return styles.active;
      case "UPCOMING":
        return styles.upcoming;
      case "COMPLETED":
        return styles.completed;
      default:
        return styles.unknown;
    }
  };

  const getStatusDescription = (status) => {
    switch (status) {
      case "ACTIVE":
        return "This is the currently active academic year.";

      case "UPCOMING":
        return "You can activate this academic year or mark it as completed.";

      case "COMPLETED":
        return "This academic year has been completed. You can reactivate it if necessary.";

      default:
        return "View and manage the status of this academic year.";
    }
  };

  const handleBack = () => {
    navigate("/admin/academic-years");
  };

  const handleEdit = () => {
    navigate(`/admin/academic-years/${id}/edit`);
  };

  const handleSetCurrent = () => {
    setActionError("");
    setActionSuccess("");
    setConfirmationAction("SET_CURRENT");
  };

  const handleMarkCompleted = () => {
    setActionError("");
    setActionSuccess("");
    setConfirmationAction("COMPLETE");
  };

  const handleCancelConfirmation = () => {
    setConfirmationAction(null);
    setActionError("");
  };

  const handleConfirmAction = async () => {
    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      if (confirmationAction === "SET_CURRENT") {
        await setCurrentAcademicYear(id);
      } else if (confirmationAction === "COMPLETE") {
        await updateAcademicYearStatus(id, "COMPLETED");
      }

      const completedAction = confirmationAction;
      setConfirmationAction(null);

      await fetchAcademicYear(false);

      setActionSuccess(
        completedAction === "SET_CURRENT"
          ? "Academic year successfully set as current."
          : "Academic year successfully marked as completed."
      );
    } catch (err) {
      setActionError(
        err.message || "Failed to update academic year status."
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <LoaderCircle size={28} className={styles.spinner} />
        <p>Loading academic year details...</p>
      </div>
    );
  }

  if (error || !academicYear) {
    return (
      <div className={styles.errorContainer}>
        <AlertCircle size={28} />
        <h2>Unable to Load Academic Year</h2>
        <p>{error || "Academic year not found."}</p>

        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back to Academic Years
        </button>
      </div>
    );
  }

  const canEdit = academicYear.status !== "COMPLETED";

  const canSetCurrent = ["UPCOMING", "COMPLETED"].includes(
    academicYear.status
  );

  const canMarkCompleted = academicYear.status === "UPCOMING";

  const detailItems = [
    {
      label: "Academic Year Name",
      value: academicYear.name || "Not available",
      icon: GraduationCap,
    },
    {
      label: "Start Date",
      value: formatDate(academicYear.startDate),
      icon: CalendarDays,
    },
    {
      label: "End Date",
      value: formatDate(academicYear.endDate),
      icon: CalendarDays,
    },
    {
      label: "Student Records",
      value: academicYear.studentRecordCount ?? 0,
      icon: Users,
    },
    {
      label: "Created At",
      value: formatDate(academicYear.createdAt),
      icon: Clock,
    },
    {
      label: "Last Updated",
      value: formatDate(academicYear.updatedAt),
      icon: Clock,
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* PAGE HEADER */}
        <div className={styles.pageHeader}>
          <div className={styles.pageTitle}>
            <h1>Academic Year Details</h1>
            <p>View and manage academic year information.</p>
          </div>

          <div className={styles.headerActions}>
            {canEdit && (
              <button
                type="button"
                className={styles.editButton}
                onClick={handleEdit}
              >
                <Pencil size={16} />
                Edit Academic Year
              </button>
            )}

            <button
              type="button"
              className={styles.backButton}
              onClick={handleBack}
            >
              <ArrowLeft size={16} />
              Back to Academic Years
            </button>
          </div>
        </div>

        {/* FEEDBACK MESSAGES */}
        {location.state?.successMessage && (
          <div className={styles.message}>
            <CheckCircle size={18} />
            <span>{location.state.successMessage}</span>
          </div>
        )}

        {actionSuccess && (
          <div className={styles.message}>
            <CheckCircle size={18} />
            <span>{actionSuccess}</span>
          </div>
        )}

        {actionError && (
          <div className={styles.errorMessage}>
            <AlertCircle size={18} />
            <span>{actionError}</span>
          </div>
        )}

        {/* ACADEMIC YEAR INFORMATION */}
        <section className={styles.detailsCard}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>
              <div className={styles.yearIcon}>
                <GraduationCap size={23} />
              </div>

              <div>
                <h2>{academicYear.name}</h2>
                <p>Academic year information and records</p>
              </div>
            </div>

            <span
              className={`${styles.statusBadge} ${getStatusClass(
                academicYear.status
              )}`}
            >
              <span className={styles.statusDot} />
              {formatStatus(academicYear.status)}
            </span>
          </div>

          <div className={styles.detailsGrid}>
            {detailItems.map((item) => {
              const Icon = item.icon;

              return (
                <div className={styles.detailItem} key={item.label}>
                  <div className={styles.detailIcon}>
                    <Icon size={19} />
                  </div>

                  <div className={styles.detailContent}>
                    <span className={styles.detailLabel}>
                      {item.label}
                    </span>

                    <strong className={styles.detailValue}>
                      {item.value}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ACADEMIC YEAR STATUS */}
        <section className={styles.statusActions}>
          <div className={styles.statusHeader}>
            <div className={styles.statusTitle}>
              <h3>Academic Year Status</h3>
              <p>{getStatusDescription(academicYear.status)}</p>
            </div>

            <span
              className={`${styles.statusBadge} ${styles.statusBadgeLarge} ${getStatusClass(
                academicYear.status
              )}`}
            >
              <span className={styles.statusDot} />
              {formatStatus(academicYear.status)}
            </span>
          </div>

          {(canSetCurrent || canMarkCompleted) && (
            <div className={styles.actionButtons}>
              {canSetCurrent && (
                <button
                  type="button"
                  className={styles.activateButton}
                  onClick={handleSetCurrent}
                  disabled={actionLoading}
                >
                  <CheckCircle size={17} />
                  Set as Current
                </button>
              )}

              {canMarkCompleted && (
                <button
                  type="button"
                  className={styles.completeButton}
                  onClick={handleMarkCompleted}
                  disabled={actionLoading}
                >
                  <Check size={17} />
                  Mark as Completed
                </button>
              )}
            </div>
          )}

          {confirmationAction && (
            <div className={styles.confirmationPanel}>
              <div className={styles.confirmationHeading}>
                <AlertCircle size={19} />

                <h4>Confirm Status Update</h4>
              </div>

              {confirmationAction === "SET_CURRENT" ? (
                <>
                  <p>
                    Are you sure you want to set{" "}
                    <strong>{academicYear.name}</strong> as the current
                    academic year?
                  </p>

                  <p>
                    The previously active academic year will automatically
                    be marked as completed.
                  </p>
                </>
              ) : (
                <p>
                  Are you sure you want to mark{" "}
                  <strong>{academicYear.name}</strong> as completed?
                  This action will update its current status.
                </p>
              )}

              <div className={styles.confirmationActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={handleCancelConfirmation}
                  disabled={actionLoading}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="button"
                  className={styles.confirmButton}
                  onClick={handleConfirmAction}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <LoaderCircle
                      size={16}
                      className={styles.spinner}
                    />
                  ) : (
                    <Check size={16} />
                  )}
                  {actionLoading ? "Updating..." : "Confirm"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AcademicYearDetails;
