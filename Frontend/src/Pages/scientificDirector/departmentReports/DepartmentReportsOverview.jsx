import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  RefreshCw,
  School,
  Users,
} from "lucide-react";

import {
  getDepartmentSummary,
} from "../../../services/scientificDirector/departmentReportService";

import {
  getSelectionPeriods,
} from "../../../services/scientificDirector/selectionPeriodService";

import styles from "./DepartmentReportsOverview.module.css";

const initialSummary = {
  totalDepartments: 0,
  activeDepartments: 0,
  inactiveDepartments: 0,
  totalCampuses: 0,
  activeCampuses: 0,
  totalSchools: 0,
  activeSchools: 0,
};

const getResponseData = (response) => response?.data ?? response ?? {};

const getSelectionPeriodList = (response) => {
  const data = response?.data ?? response ?? {};

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.data)) return data.data;

  return (
    data.selectionPeriods ||
    data.periods ||
    data.items ||
    data.results ||
    []
  );
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString();

export default function DepartmentReportsOverview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedPeriodId =
    searchParams.get("selectionPeriodId") || "";

  const [summary, setSummary] = useState(initialSummary);
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] =
    useState(requestedPeriodId);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedPeriod = selectionPeriods.find(
    (period) => period.id === selectedPeriodId
  );

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, periodsResponse] = await Promise.all([
        getDepartmentSummary(),
        getSelectionPeriods({ page: 1, limit: 100 }),
      ]);

      const summaryData = getResponseData(summaryResponse);
      const periods = getSelectionPeriodList(periodsResponse);

      setSummary({
        ...initialSummary,
        ...summaryData,
      });

      setSelectionPeriods(periods);

      const requestedPeriodExists = periods.some(
        (period) => period.id === requestedPeriodId
      );

      if (requestedPeriodExists) {
        setSelectedPeriodId(requestedPeriodId);
      } else {
        const availablePeriod = periods.find((period) =>
          ["CLOSED", "COMPLETED"].includes(period.status)
        );

        setSelectedPeriodId(
          availablePeriod?.id || periods[0]?.id || ""
        );
      }
    } catch (err) {
      setError(
        err.message || "Unable to load department reports overview."
      );
    } finally {
      setLoading(false);
    }
  }, [requestedPeriodId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handlePeriodChange = (event) => {
    setSelectedPeriodId(event.target.value);
  };

  const handleReportNavigation = (reportType) => {
    if (!selectedPeriodId) {
      setError("Please select a selection period first.");
      return;
    }

    navigate(
      `/scientific-director/department-reports/${reportType}?selectionPeriodId=${encodeURIComponent(
        selectedPeriodId
      )}`
    );
  };

  const handleCardKeyDown = (event, reportType) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleReportNavigation(reportType);
    }
  };

  const reportCards = [
    {
      title: "Department Allocation Report",
      description:
        "Review allocated and unallocated students and see how students are distributed across departments.",
      icon: Users,
      action: "allocation",
      iconClass: styles.allocationIcon,
      actionLabel: "View allocation report",
    },
    {
      title: "Department Capacity Report",
      description:
        "Analyze approved department capacity, allocated seats, remaining seats, and occupancy rates.",
      icon: Activity,
      action: "capacity",
      iconClass: styles.capacityIcon,
      actionLabel: "View capacity report",
    },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.topBar}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>
            Scientific Director
          </span>

          <h1>Department Reports Overview</h1>

          <p>
            Monitor department information, allocation results, and
            department capacity across the university.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={loadOverview}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? styles.spinning : ""}
          />
          Refresh
        </button>
      </header>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* University-wide summary */}
      <section className={styles.summarySection}>
        <div className={styles.summaryHeading}>
          <div>
            <h2>University Overview</h2>
            <p>
              General department, campus, and school statistics across
              the university.
            </p>
          </div>

          <span className={styles.globalLabel}>
            University-wide
          </span>
        </div>

        <div className={styles.summaryGrid}>
          <article className={styles.summaryCard}>
            <div className={styles.summaryIcon}>
              <Building2 size={21} />
            </div>

            <div className={styles.summaryContent}>
              <span>Total Departments</span>
              <strong>
                {loading
                  ? "—"
                  : formatNumber(summary.totalDepartments)}
              </strong>
            </div>
          </article>

          <article className={styles.summaryCard}>
            <div
              className={`${styles.summaryIcon} ${styles.successIcon}`}
            >
              <Users size={21} />
            </div>

            <div className={styles.summaryContent}>
              <span>Active Departments</span>
              <strong>
                {loading
                  ? "—"
                  : formatNumber(summary.activeDepartments)}
              </strong>
              <small>
                {formatNumber(summary.inactiveDepartments)} inactive
              </small>
            </div>
          </article>

          <article className={styles.summaryCard}>
            <div
              className={`${styles.summaryIcon} ${styles.campusIcon}`}
            >
              <Building2 size={21} />
            </div>

            <div className={styles.summaryContent}>
              <span>Total Campuses</span>
              <strong>
                {loading
                  ? "—"
                  : formatNumber(summary.totalCampuses)}
              </strong>
              <small>
                {formatNumber(summary.activeCampuses)} active
              </small>
            </div>
          </article>

          <article className={styles.summaryCard}>
            <div
              className={`${styles.summaryIcon} ${styles.schoolIcon}`}
            >
              <School size={21} />
            </div>

            <div className={styles.summaryContent}>
              <span>Total Schools</span>
              <strong>
                {loading
                  ? "—"
                  : formatNumber(summary.totalSchools)}
              </strong>
              <small>
                {formatNumber(summary.activeSchools)} active
              </small>
            </div>
          </article>
        </div>
      </section>

      {/* Selection period */}
      <section className={styles.periodSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Select Selection Period</h2>
            <p>
              Choose a selection period to explore its allocation and
              capacity reports.
            </p>
          </div>
        </div>

        <div className={styles.periodSelector}>
          <div className={styles.periodField}>
            <label htmlFor="reportSelectionPeriod">
              Selection period
            </label>

            <select
              id="reportSelectionPeriod"
              value={selectedPeriodId}
              onChange={handlePeriodChange}
              disabled={loading || selectionPeriods.length === 0}
            >
              <option value="">
                {loading
                  ? "Loading selection periods..."
                  : "Select selection period"}
              </option>

              {selectionPeriods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.name} ({period.status})
                </option>
              ))}
            </select>
          </div>

          {selectedPeriod && (
            <div className={styles.selectedPeriodInfo}>
              <span className={styles.periodType}>
                {selectedPeriod.type}
              </span>

              <span
                className={`${styles.periodStatus} ${
                  styles[selectedPeriod.status?.toLowerCase()] || ""
                }`}
              >
                <span className={styles.statusDot} />
                {selectedPeriod.status}
              </span>

              {selectedPeriod.academicYear?.name && (
                <span className={styles.academicYear}>
                  Academic Year: {selectedPeriod.academicYear.name}
                </span>
              )}
            </div>
          )}
        </div>

        {!loading && selectionPeriods.length === 0 && (
          <p className={styles.periodError}>
            No selection periods are available.
          </p>
        )}
      </section>

      {/* Report navigation */}
      <section className={styles.reportsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Available Reports</h2>
            <p>
              Select a report to view detailed information for the
              selected period.
            </p>
          </div>
        </div>

        <div className={styles.reportGrid}>
          {reportCards.map((report) => {
            const Icon = report.icon;

            return (
              <article
                key={report.action}
                className={`${styles.reportCard} ${
                  !selectedPeriodId || loading
                    ? styles.disabledCard
                    : ""
                }`}
                role="link"
                tabIndex={selectedPeriodId && !loading ? 0 : -1}
                aria-disabled={!selectedPeriodId || loading}
                aria-label={`${report.title}. ${report.actionLabel}`}
                onClick={() => {
                  if (selectedPeriodId && !loading) {
                    handleReportNavigation(report.action);
                  }
                }}
                onKeyDown={(event) => {
                  if (selectedPeriodId && !loading) {
                    handleCardKeyDown(event, report.action);
                  }
                }}
              >
                <div className={styles.reportCardTop}>
                  <div
                    className={`${styles.reportIcon} ${report.iconClass}`}
                  >
                    <Icon size={23} />
                  </div>

                  <span className={styles.reportNumber}>
                    {report.action === "allocation" ? "01" : "02"}
                  </span>
                </div>

                <div className={styles.reportContent}>
                  <h3>{report.title}</h3>
                  <p>{report.description}</p>
                </div>

                <div className={styles.reportLink}>
                  <span>{report.actionLabel}</span>
                  <ArrowRight size={17} />
                </div>
              </article>
            );
          })}
        </div>

        {!selectedPeriodId && !loading && (
          <p className={styles.reportHint}>
            Select a selection period to access the reports.
          </p>
        )}
      </section>
    </main>
  );
}