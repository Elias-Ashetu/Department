
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  RefreshCw,
  Settings,
  AlertCircle,
  CheckCircle2,
  X,
  Send,
} from "lucide-react";

import {
  getMyDepartmentConfigurations,
  submitDepartmentConfiguration,
} from "../../../../services/departmentHead/departmentConfigurationService";

import { getSelectionPeriods } from
  "../../../../services/scientificDirector/selectionPeriodService";

import ConfigurationFilters from
  "../../components/DepartmentConfiguration/configurationFilters/ConfigurationFilters";

import ConfigurationTable from
  "../../components/DepartmentConfiguration/configurationTable/ConfigurationTable";

import styles from "./MyConfigurations.module.css";

// ============================================
// EXTRACT LIST FROM API RESPONSE
// ============================================

const extractList = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.selectionPeriods)) {
    return data.selectionPeriods;
  }

  return [];
};

// ============================================
// MY CONFIGURATIONS PAGE
// ============================================

const MyConfigurations = () => {
  const navigate = useNavigate();

  // ------------------------------------------
  // STATE
  // ------------------------------------------

  const [configurations, setConfigurations] = useState([]);
  const [periods, setPeriods] = useState([]);

  const [selectionPeriodId, setSelectionPeriodId] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [submittingId, setSubmittingId] = useState(null);
  const [confirmConfiguration, setConfirmConfiguration] = useState(null);

  // ------------------------------------------
  // FILTER CONFIGURATIONS ON FRONTEND
  // ------------------------------------------

  const filteredConfigurations = configurations.filter((item) => {
    const itemPeriodId =
      item.selectionPeriodId || item.selectionPeriod?.id || "";

    const matchesPeriod =
      !selectionPeriodId ||
      String(itemPeriodId) === String(selectionPeriodId);

    const matchesStatus =
      !status ||
      String(item.status || "").toUpperCase() ===
        status.toUpperCase();

    return matchesPeriod && matchesStatus;
  });

  // ------------------------------------------
  // LOAD MY CONFIGURATIONS
  // ------------------------------------------

  const loadConfigurations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Do not send filters or query parameters
      // to the /my endpoint.

      const response = await getMyDepartmentConfigurations();

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to load configurations."
        );
      }

      setConfigurations(extractList(response));
    } catch (err) {
      console.error("LOAD MY CONFIGURATIONS ERROR:", err);

      setConfigurations([]);

      setError(
        err.message || "Unable to load your department configurations."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ------------------------------------------
  // LOAD SELECTION PERIODS
  // ------------------------------------------

  const loadPeriods = useCallback(async () => {
    try {
      const response = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to load selection periods."
        );
      }

      setPeriods(extractList(response));
    } catch (err) {
      console.error("LOAD SELECTION PERIODS ERROR:", err);
    }
  }, []);

  // ------------------------------------------
  // INITIAL DATA LOADING
  // ------------------------------------------

  useEffect(() => {
    loadPeriods();
  }, [loadPeriods]);

  useEffect(() => {
    loadConfigurations();
  }, [loadConfigurations]);

  // ------------------------------------------
  // REFRESH
  // ------------------------------------------

  const handleRefresh = () => {
    setRefreshing(true);
    setSuccess("");
    loadConfigurations();
  };

  // ------------------------------------------
  // RESET FILTERS
  // ------------------------------------------

  const handleResetFilters = () => {
    setSelectionPeriodId("");
    setStatus("");
  };

  // ------------------------------------------
  // VIEW CONFIGURATION DETAILS
  // ------------------------------------------

  const handleViewConfiguration = (configuration) => {
    if (!configuration?.id) {
      setError("Configuration ID is missing.");
      return;
    }

    navigate(
      `/department-head/department-configurations/${configuration.id}`
    );
  };

  // ------------------------------------------
  // SUBMIT CONFIGURATION
  // ------------------------------------------

  const handleSubmitConfiguration = async () => {
    if (!confirmConfiguration) return;

    const configurationId = confirmConfiguration.id;

    try {
      setSubmittingId(configurationId);
      setError("");
      setSuccess("");

      const response = await submitDepartmentConfiguration(
        configurationId
      );

      if (response?.success === false) {
        throw new Error(
          response.message || "Unable to submit configuration."
        );
      }

      setSuccess(
        response?.message ||
          "Configuration submitted successfully for Dean approval."
      );

      setConfirmConfiguration(null);

      await loadConfigurations();
    } catch (err) {
      console.error("SUBMIT CONFIGURATION ERROR:", err);

      setError(
        err.message || "Unable to submit configuration for approval."
      );
    } finally {
      setSubmittingId(null);
    }
  };

  // ------------------------------------------
  // SUMMARY COUNTS
  // ------------------------------------------

  const totalCount = configurations.length;

  const draftCount = configurations.filter(
    (item) => item.status === "DRAFT"
  ).length;

  const pendingCount = configurations.filter(
    (item) => item.status === "PENDING_APPROVAL"
  ).length;

  const approvedCount = configurations.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const rejectedCount = configurations.filter(
    (item) => item.status === "REJECTED"
  ).length;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className={styles.page}>
      {/* PAGE HEADER */}

      <header className={styles.header}>
        <div className={styles.headerIcon}>
          <Settings size={23} />
        </div>

        <div className={styles.headerText}>
          <h1>My Department Configurations</h1>

          <p>
            View and manage your department selection configuration proposals.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinner : ""}
          />
          Refresh
        </button>
      </header>

      {/* NOTIFICATIONS */}

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY */}

      <section className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span>Total Configurations</span>
          <strong>{loading ? "—" : totalCount}</strong>
        </div>

        <div className={styles.summaryCard}>
          <span>Draft</span>
          <strong>{loading ? "—" : draftCount}</strong>
        </div>

        <div className={styles.summaryCard}>
          <span>Pending Approval</span>
          <strong>{loading ? "—" : pendingCount}</strong>
        </div>

        <div className={styles.summaryCard}>
          <span>Approved</span>
          <strong>{loading ? "—" : approvedCount}</strong>
        </div>

        <div className={styles.summaryCard}>
          <span>Rejected</span>
          <strong>{loading ? "—" : rejectedCount}</strong>
        </div>
      </section>

      {/* FILTERS */}

      <ConfigurationFilters
        periods={periods}
        selectionPeriodId={selectionPeriodId}
        status={status}
        onSelectionPeriodChange={setSelectionPeriodId}
        onStatusChange={setStatus}
        onReset={handleResetFilters}
      />

      {/* CONFIGURATION TABLE */}

      <section className={styles.listSection}>
        <div className={styles.listHeader}>
          <div>
            <h2>Configuration Records</h2>

            <p>
              {loading
                ? "Loading records..."
                : `${filteredConfigurations.length} configuration(s) found`}
            </p>
          </div>
        </div>

        <ConfigurationTable
          configurations={filteredConfigurations}
          loading={loading}
          submittingId={submittingId}
          onSubmit={setConfirmConfiguration}
          onView={handleViewConfiguration}
        />
      </section>

      {/* SUBMIT CONFIRMATION */}

      {confirmConfiguration && (
        <div className={styles.confirmationPanel}>
          <div>
            <h3>Submit Configuration?</h3>

            <p>
              Are you sure you want to submit this draft configuration
              to the Dean for approval? You should review the details
              before submitting.
            </p>
          </div>

          <div className={styles.confirmationActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setConfirmConfiguration(null)}
              disabled={submittingId === confirmConfiguration.id}
            >
              Cancel
            </button>

            <button
              type="button"
              className={styles.confirmButton}
              onClick={handleSubmitConfiguration}
              disabled={submittingId === confirmConfiguration.id}
            >
              <Send size={16} />

              {submittingId === confirmConfiguration.id
                ? "Submitting..."
                : "Confirm Submission"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyConfigurations;
