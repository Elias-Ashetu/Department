
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  LoaderCircle,
  Send,
} from "lucide-react";

import { getSelectionPeriods } from "../../../../services/scientificDirector/selectionPeriodService.js";
import { createLatePreferenceRequest } from "../../../../services/student/studentPreferenceService.js";

import styles from "./LatePreferenceRequest.module.css";

function LatePreferenceRequest() {
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [reason, setReason] = useState("");

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSelectionPeriods = useCallback(async () => {
    try {
      setLoadingPeriods(true);
      setError("");

      const response = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      const periods = response?.data?.data || [];

      // Only periods with a configured late preference window
      const eligiblePeriods = periods.filter(
        (period) =>
          period.latePreferenceStartDate &&
          period.latePreferenceEndDate
      );

      setSelectionPeriods(eligiblePeriods);

      setSelectedPeriodId((currentId) => {
        if (
          currentId &&
          eligiblePeriods.some((period) => period.id === currentId)
        ) {
          return currentId;
        }

        return eligiblePeriods[0]?.id || "";
      });
    } catch (err) {
      setError(err.message || "Failed to load selection periods.");
    } finally {
      setLoadingPeriods(false);
    }
  }, []);

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  const selectedPeriod = selectionPeriods.find(
    (period) => period.id === selectedPeriodId
  );

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsedDate);
  };

  const isLateWindowOpen = (period) => {
    if (!period?.latePreferenceStartDate || !period?.latePreferenceEndDate) {
      return false;
    }

    const now = Date.now();

    return (
      now >= new Date(period.latePreferenceStartDate).getTime() &&
      now <= new Date(period.latePreferenceEndDate).getTime()
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedPeriodId) {
      setError("Please select a selection period.");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason for your late request.");
      return;
    }

    if (reason.trim().length < 10) {
      setError("Please provide a more detailed reason (at least 10 characters).");
      return;
    }

    if (!selectedPeriod || !isLateWindowOpen(selectedPeriod)) {
      setError("The late preference request period is not currently open.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to submit this late preference request?"
    );

    if (!confirmed) return;

    try {
      setSubmitting(true);

      await createLatePreferenceRequest({
        selectionPeriodId: selectedPeriodId,
        reason: reason.trim(),
      });

      setSuccess(
        "Your late preference request has been submitted successfully. It is subject to review and approval."
      );

      setReason("");
    } catch (err) {
      setError(err.message || "Failed to submit your late preference request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPeriods) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>
          <LoaderCircle className={styles.spinner} size={24} />
          <p>Loading selection periods...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <Clock size={23} />
        </div>

        <div>
          <h1>Late Preference Request</h1>
          <p>
            Request permission to submit department preferences after the
            regular submission deadline.
          </p>
        </div>
      </div>

      <div className={styles.notice}>
        <AlertCircle size={19} />
        <p>
          Submitting this request does not guarantee approval. Your request
          must be reviewed by the responsible university authority.
        </p>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {!selectionPeriods.length ? (
        <div className={styles.emptyState}>
          <Clock size={32} />
          <h3>No late request periods configured</h3>
          <p>
            There are currently no selection periods with a configured late
            preference window.
          </p>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <FileText size={20} />
            <div>
              <h2>Request Details</h2>
              <p>Complete the information below.</p>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="selectionPeriod">
              Selection Period <span>*</span>
            </label>

            <select
              id="selectionPeriod"
              value={selectedPeriodId}
              onChange={(event) => {
                setSelectedPeriodId(event.target.value);
                setError("");
                setSuccess("");
              }}
              required
            >
              {selectionPeriods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.name} — {period.academicYear?.name || "Academic year"}
                </option>
              ))}
            </select>
          </div>

          {selectedPeriod && (
            <div className={styles.periodDetails}>
              <div>
                <span>Late submission opens</span>
                <strong>{formatDate(selectedPeriod.latePreferenceStartDate)}</strong>
              </div>

              <div>
                <span>Late submission closes</span>
                <strong>{formatDate(selectedPeriod.latePreferenceEndDate)}</strong>
              </div>

              <div>
                <span>Request window</span>
                <strong
                  className={
                    isLateWindowOpen(selectedPeriod)
                      ? styles.openStatus
                      : styles.closedStatus
                  }
                >
                  {isLateWindowOpen(selectedPeriod) ? "Currently open" : "Not open"}
                </strong>
              </div>
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="reason">
              Reason for Late Submission <span>*</span>
            </label>

            <textarea
              id="reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setError("");
                setSuccess("");
              }}
              placeholder="Explain why you were unable to submit your department preferences during the regular submission period..."
              rows={6}
              maxLength={1000}
              required
            />

            <div className={styles.characterCount}>
              {reason.length}/1000 characters
            </div>
          </div>

          <div className={styles.formFooter}>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={
                submitting ||
                !selectedPeriodId ||
                !isLateWindowOpen(selectedPeriod)
              }
            >
              {submitting ? (
                <>
                  <LoaderCircle className={styles.spinner} size={17} />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Submit Request
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default LatePreferenceRequest;
