
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileCheck2,
  GitBranch,
  GraduationCap,
  RefreshCw,
  Users,
  ArrowRight,
  Settings2,
  History,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowByPeriod,
  getAllocationWorkflowPendingActions,
} from "../../../services/coordinator/allocationWorkflowService";

import styles from "./CoordinatorDashboard.module.css";

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString();

const formatStatus = (status) => {
  if (!status) return "Not available";

  return String(status)
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getDisplayValue = (value, fallback = "Not available") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.label ||
      value.title ||
      value.code ||
      value.status ||
      fallback
    );
  }

  return String(value);
};

const getStatusClass = (status) => {
  switch (String(status || "").toUpperCase()) {
    case "APPROVED":
    case "PUBLISHED":
    case "COMPLETED":
      return styles.statusSuccess;

    case "PENDING":
    case "PENDING_APPROVAL":
    case "SUBMITTED":
    case "RUNNING":
      return styles.statusWarning;

    case "REJECTED":
    case "FAILED":
    case "CANCELLED":
    case "RETURNED":
    case "WITHDRAWN":
      return styles.statusDanger;

    default:
      return styles.statusNeutral;
  }
};

const normalizeResponse = (response) => {
  let result = response;

  for (let index = 0; index < 3; index += 1) {
    if (
      result &&
      typeof result === "object" &&
      result.data &&
      typeof result.data === "object" &&
      !Array.isArray(result.data)
    ) {
      result = result.data;
    } else {
      break;
    }
  }

  return result || {};
};

const getLatestRun = (period) =>
  period?.latestRun ||
  period?.allocationRuns?.latest ||
  (Array.isArray(period?.allocationRuns)
    ? period.allocationRuns[0]
    : null) ||
  null;

const getLatestSubmission = (period) =>
  period?.latestSubmission ||
  period?.latestRun?.submissions?.[0] ||
  period?.latestRun?.latestSubmission ||
  null;

const getLatestFinalVersion = (period) =>
  period?.latestFinalVersion ||
  period?.finalAllocationVersions?.latest ||
  (Array.isArray(period?.finalAllocationVersions)
    ? period.finalAllocationVersions[0]
    : null) ||
  null;

const getDefaultPeriod = (periods) => {
  if (!periods.length) return "";

  const publishedPeriod = periods.find(
    (item) =>
      String(getLatestFinalVersion(item)?.status).toUpperCase() ===
      "PUBLISHED"
  );

  if (publishedPeriod) return publishedPeriod.id;

  const completedPeriod = periods.find(
    (item) => String(item.status).toUpperCase() === "COMPLETED"
  );

  if (completedPeriod) return completedPeriod.id;

  const openPeriod = periods.find(
    (item) => String(item.status).toUpperCase() === "OPEN"
  );

  return openPeriod?.id || periods[0]?.id || "";
};

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <article className={styles.statCard}>
      <div className={styles.statInfo}>
        <span className={styles.statTitle}>{title}</span>
        <strong className={styles.statValue}>
          {formatNumber(value)}
        </strong>
        <span className={styles.statDescription}>
          {description}
        </span>
      </div>

      <div className={styles.statIcon}>
        <Icon size={21} />
      </div>
    </article>
  );
}

function SectionHeading({ title, description, icon: Icon }) {
  return (
    <div className={styles.sectionHeading}>
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>

      {Icon && <Icon className={styles.sectionIcon} size={21} />}
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`${styles.statusBadge} ${getStatusClass(status)}`}>
      {formatStatus(status)}
    </span>
  );
}

export default function CoordinatorDashboard() {
  const [overview, setOverview] = useState(null);
  const [pendingActions, setPendingActions] = useState(null);
  const [periodDetails, setPeriodDetails] = useState(null);

  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [periodLoading, setPeriodLoading] = useState(false);

  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");

  const periodRequestRef = useRef(0);

  const periods = useMemo(
    () => (Array.isArray(overview?.periods) ? overview.periods : []),
    [overview]
  );

  const selectedPeriod = useMemo(
    () => periods.find((item) => item.id === selectedPeriodId) || null,
    [periods, selectedPeriodId]
  );

  const summary = overview?.summary || {};
  const workflowSummary = summary.workflowSummary || {};
  const pendingSummary = pendingActions?.summary || {};
  const pendingData = pendingActions?.actions || {};

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [overviewResult, pendingResult] = await Promise.all([
        getAllocationWorkflowOverview(),
        getAllocationWorkflowPendingActions(),
      ]);

      const normalizedOverview = normalizeResponse(overviewResult);
      const normalizedPending = normalizeResponse(pendingResult);

      if (!Array.isArray(normalizedOverview.periods)) {
        throw new Error(
          "The allocation workflow overview did not return a valid periods list."
        );
      }

      setOverview(normalizedOverview);
      setPendingActions(normalizedPending);

      setSelectedPeriodId((currentId) => {
        const stillExists = normalizedOverview.periods.some(
          (item) => item.id === currentId
        );

        return stillExists
          ? currentId
          : getDefaultPeriod(normalizedOverview.periods);
      });
    } catch (err) {
      setError(
        err.message || "Unable to load coordinator dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchPeriodDetails = useCallback(async (periodId) => {
    const requestId = ++periodRequestRef.current;

    if (!periodId) {
      setPeriodDetails(null);
      setPeriodLoading(false);
      setDetailsError("");
      return;
    }

    setPeriodLoading(true);
    setDetailsError("");
    setPeriodDetails(null);

    try {
      const result = await getAllocationWorkflowByPeriod(periodId);

      if (requestId !== periodRequestRef.current) return;

      setPeriodDetails(normalizeResponse(result));
    } catch (err) {
      if (requestId !== periodRequestRef.current) return;

      setPeriodDetails(null);
      setDetailsError(
        err.message || "Unable to load selection period details."
      );
    } finally {
      if (requestId === periodRequestRef.current) {
        setPeriodLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchDashboard();

    return () => {
      periodRequestRef.current += 1;
    };
  }, [fetchDashboard]);

  useEffect(() => {
    fetchPeriodDetails(selectedPeriodId);
  }, [selectedPeriodId, fetchPeriodDetails]);

  const handleRefresh = async () => {
    await fetchDashboard(true);

    if (selectedPeriodId) {
      await fetchPeriodDetails(selectedPeriodId);
    }
  };

  const period = useMemo(() => {
    if (!selectedPeriod) return null;

    const detailedSelectionPeriod = periodDetails?.selectionPeriod || {};

    return {
      ...selectedPeriod,
      ...detailedSelectionPeriod,
      ...periodDetails,
      departmentConfiguration:
        periodDetails?.departmentConfiguration ||
        detailedSelectionPeriod?.departmentConfiguration ||
        selectedPeriod.departmentConfiguration,
      scoringConfiguration:
        periodDetails?.scoringConfiguration ||
        detailedSelectionPeriod?.scoringConfiguration ||
        selectedPeriod.scoringConfiguration,
      allocationRuns:
        periodDetails?.allocationRuns ||
        detailedSelectionPeriod?.allocationRuns ||
        selectedPeriod.allocationRuns,
      latestRun:
        periodDetails?.latestRun ||
        detailedSelectionPeriod?.latestRun ||
        selectedPeriod.latestRun,
      latestSubmission:
        periodDetails?.latestSubmission ||
        detailedSelectionPeriod?.latestSubmission ||
        selectedPeriod.latestSubmission,
      latestFinalVersion:
        periodDetails?.latestFinalVersion ||
        detailedSelectionPeriod?.latestFinalVersion ||
        selectedPeriod.latestFinalVersion,
      finalAllocationVersions:
        periodDetails?.finalAllocationVersions ||
        detailedSelectionPeriod?.finalAllocationVersions ||
        selectedPeriod.finalAllocationVersions,
    };
  }, [selectedPeriod, periodDetails]);

  const configuration = period?.departmentConfiguration || {};
  const departments = Array.isArray(configuration.departments)
    ? configuration.departments
    : [];

  const totalConfigurations =
    configuration.total ?? departments.length;

  const approvedConfigurations =
    configuration.approved ??
    departments.filter((item) => item.status === "APPROVED").length;

  const pendingConfigurations =
    configuration.pendingApproval ??
    departments.filter((item) => item.status === "PENDING_APPROVAL").length;

  const latestRun = getLatestRun(period);
  const latestSubmission = getLatestSubmission(period);
  const latestFinalVersion = getLatestFinalVersion(period);
  const scoringConfig =
    period?.scoringConfiguration || period?.scoringConfig;

  const failedRuns = Array.isArray(pendingData.failedRuns)
    ? pendingData.failedRuns
    : [];

  const selectedPeriodQuery = selectedPeriodId
    ? `?selectionPeriodId=${encodeURIComponent(selectedPeriodId)}`
    : "";

  const workflowLinks = [
    {
      title: "Allocation Workflow",
      description: "View the complete allocation process and its current progress.",
      path: `/coordinator/allocation-workflow${selectedPeriodQuery}`,
      icon: GitBranch,
    },
    {
      title: "Department Configurations",
      description: "Monitor department capacity proposals and approvals.",
      path: `/coordinator/allocation-workflow/department-configurations${selectedPeriodQuery}`,
      icon: Building2,
      count: pendingConfigurations,
      countLabel: "Pending",
    },
    {
      title: "Failed Allocation Runs",
      description: "Review failed allocation executions and their causes.",
      path: `/coordinator/allocation-workflow/failed-runs${selectedPeriodQuery}`,
      icon: AlertCircle,
      count: failedRuns.length,
      countLabel: "Failed",
    },
    {
      title: "Submission Overview",
      description: "Track allocation submissions and review decisions.",
      path: `/coordinator/allocation-workflow/submissions${selectedPeriodQuery}`,
      icon: ClipboardList,
      count: pendingSummary.pendingSubmissionReviews,
      countLabel: "Pending review",
    },
    {
      title: "Publication History",
      description: "View final allocation version publication events.",
      path: `/coordinator/allocation-workflow/publication-history${selectedPeriodQuery}`,
      icon: History,
    },
    {
      title: "Allocation Statistics",
      description: "Explore published allocation results and distributions.",
      path: `/coordinator/allocation-statistics${selectedPeriodQuery}`,
      icon: BarChart3,
    },
  ];

  const pendingItems = [
    {
      title: "Department Configurations",
      description: "Awaiting approval",
      count: pendingSummary.pendingDepartmentConfigurations,
      icon: Building2,
    },
    {
      title: "Allocation Submissions",
      description: "Awaiting review",
      count: pendingSummary.pendingSubmissionReviews,
      icon: ClipboardList,
    },
    {
      title: "Returned Submissions",
      description: "Require coordinator attention",
      count: pendingSummary.returnedSubmissions,
      icon: AlertCircle,
    },
    {
      title: "Final Versions",
      description: "Awaiting publication",
      count: pendingSummary.approvedVersionsAwaitingPublication,
      icon: FileCheck2,
    },
    {
      title: "Reconsideration Requests",
      description: "Awaiting processing",
      count: pendingSummary.pendingReconsiderationRequests,
      icon: Users,
    },
    {
      title: "Reconsideration Revisions",
      description: "Awaiting review",
      count: pendingSummary.pendingReconsiderationRevisions,
      icon: ClipboardList,
    },
  ].filter((item) => Number(item.count || 0) > 0);

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingState}>
          <RefreshCw className={styles.spin} size={25} />
          <p>Loading coordinator dashboard...</p>
        </div>
      </main>
    );
  }

  if (error && !overview) {
    return (
      <main className={styles.page}>
        <div className={styles.errorState}>
          <AlertCircle size={25} />
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => fetchDashboard()}
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Coordinator Workspace</span>
          <h1>Dashboard</h1>
          <p>
            Monitor student records, selection periods, and allocation
            activities from one place.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? styles.spin : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && (
        <div className={styles.warningBanner}>
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Overall summary */}
      <section className={styles.statsGrid}>
        <StatCard
          title="Total Students"
          value={summary.totalStudents}
          description={`${formatNumber(summary.activeStudents)} active students`}
          icon={Users}
        />

        <StatCard
          title="Departments"
          value={summary.activeDepartments}
          description={`${formatNumber(summary.totalDepartments)} total departments`}
          icon={GraduationCap}
        />

        <StatCard
          title="Selection Periods"
          value={workflowSummary.totalSelectionPeriods}
          description={`${formatNumber(workflowSummary.openSelectionPeriods)} currently open`}
          icon={CalendarDays}
        />

        <StatCard
          title="Allocation Runs"
          value={workflowSummary.periodsWithAllocationRuns}
          description={`${formatNumber(workflowSummary.runningAllocationRuns)} currently running`}
          icon={GitBranch}
        />

        <StatCard
          title="Pending Submissions"
          value={workflowSummary.pendingSubmissionReviews}
          description="Awaiting review"
          icon={ClipboardList}
        />

        <StatCard
          title="Published Versions"
          value={workflowSummary.publishedFinalVersions}
          description="Final allocation versions"
          icon={FileCheck2}
        />
      </section>

      {/* Attention required */}
      <section className={styles.panel}>
        <SectionHeading
          title="Requires Attention"
          description="Outstanding tasks across the allocation workflow"
          icon={Clock3}
        />

        {pendingItems.length === 0 && failedRuns.length === 0 ? (
          <div className={styles.successState}>
            <CheckCircle2 size={21} />
            <span>There are no outstanding workflow actions.</span>
          </div>
        ) : (
          <div className={styles.pendingGrid}>
            {pendingItems.map((item) => {
              const Icon = item.icon;

              return (
                <div className={styles.pendingItem} key={item.title}>
                  <div className={styles.pendingIcon}>
                    <Icon size={19} />
                  </div>

                  <div className={styles.pendingInfo}>
                    <strong>{item.title}</strong>
                    <span>{item.description}</span>
                  </div>

                  <span className={styles.pendingCount}>
                    {formatNumber(item.count)}
                  </span>
                </div>
              );
            })}

            {failedRuns.length > 0 && (
              <div className={styles.pendingItem}>
                <div className={`${styles.pendingIcon} ${styles.dangerIcon}`}>
                  <AlertCircle size={19} />
                </div>

                <div className={styles.pendingInfo}>
                  <strong>Failed Allocation Runs</strong>
                  <span>Require investigation</span>
                </div>

                <span className={`${styles.pendingCount} ${styles.dangerCount}`}>
                  {formatNumber(failedRuns.length)}
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Selected selection period */}
      <section className={styles.panel}>
        <SectionHeading
          title="Selection Period"
          description="A quick overview of the selected allocation period"
          icon={CalendarDays}
        />

        <div className={styles.periodSelector}>
          <label htmlFor="selection-period">
            Select selection period
          </label>

          <select
            id="selection-period"
            className={styles.select}
            value={selectedPeriodId}
            onChange={(event) => setSelectedPeriodId(event.target.value)}
          >
            {periods.length === 0 && (
              <option value="">No selection periods available</option>
            )}

            {periods.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({formatStatus(item.status)})
              </option>
            ))}
          </select>
        </div>

        {!selectedPeriod ? (
          <div className={styles.emptyState}>
            <CalendarDays size={24} />
            <p>No selection period is available.</p>
          </div>
        ) : periodLoading ? (
          <div className={styles.inlineLoading}>
            <RefreshCw size={16} className={styles.spin} />
            Loading selection period information...
          </div>
        ) : (
          <>
            {detailsError && (
              <div className={styles.warningBanner}>
                <AlertCircle size={16} />
                {detailsError}
              </div>
            )}

            <div className={styles.periodSummary}>
              <div className={styles.periodTitle}>
                <div>
                  <h3>{getDisplayValue(period?.name || selectedPeriod.name)}</h3>
                  <span>
                    {getDisplayValue(
                      period?.academicYear,
                      "Academic year unavailable"
                    )}
                  </span>
                </div>

                <StatusBadge status={period?.status || selectedPeriod.status} />
              </div>

              <div className={styles.workflowMetrics}>
                <div>
                  <span>Department configurations</span>
                  <strong>
                    {formatNumber(approvedConfigurations)} /{" "}
                    {formatNumber(totalConfigurations)} approved
                  </strong>
                </div>

                <div>
                  <span>Pending department approvals</span>
                  <strong>{formatNumber(pendingConfigurations)}</strong>
                </div>

                <div>
                  <span>Allocation runs</span>
                  <strong>
                    {formatNumber(
                      Array.isArray(period?.allocationRuns)
                        ? period.allocationRuns.length
                        : period?.allocationRuns?.total ?? 0
                    )}
                  </strong>
                </div>

                <div>
                  <span>Scoring configuration</span>
                  <strong>
                    {scoringConfig
                      ? `${formatNumber(scoringConfig.gpaWeight)}% GPA · ${formatNumber(scoringConfig.preferenceWeight)}% Preferences`
                      : "Not configured"}
                  </strong>
                </div>
              </div>

              <div className={styles.latestActivity}>
                <div>
                  <span>Latest allocation run</span>
                  {latestRun ? (
                    <div className={styles.activityValue}>
                      <strong>Run #{latestRun.runNumber ?? "N/A"}</strong>
                      <StatusBadge status={latestRun.status} />
                    </div>
                  ) : (
                    <strong className={styles.mutedValue}>No runs yet</strong>
                  )}
                </div>

                <div>
                  <span>Latest submission</span>
                  {latestSubmission ? (
                    <div className={styles.activityValue}>
                      <strong>
                        Submission #{latestSubmission.submissionNumber ?? "N/A"}
                      </strong>
                      <StatusBadge status={latestSubmission.status} />
                    </div>
                  ) : (
                    <strong className={styles.mutedValue}>
                      No submission yet
                    </strong>
                  )}
                </div>

                <div>
                  <span>Final allocation version</span>
                  {latestFinalVersion ? (
                    <div className={styles.activityValue}>
                      <strong>
                        Version #{latestFinalVersion.versionNumber ?? "N/A"}
                      </strong>
                      <StatusBadge status={latestFinalVersion.status} />
                    </div>
                  ) : (
                    <strong className={styles.mutedValue}>
                      No final version
                    </strong>
                  )}
                </div>
              </div>

              <Link
                to={`/coordinator/allocation-workflow${selectedPeriodQuery}`}
                className={styles.textLink}
              >
                View complete allocation workflow
                <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Allocation management navigation */}
      <section className={styles.navigationSection}>
        <SectionHeading
          title="Allocation Management"
          description="Open a dedicated page to manage and review each workflow area."
          icon={Settings2}
        />

        <div className={styles.navigationGrid}>
          {workflowLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.path}
                className={styles.navigationCard}
                key={item.title}
              >
                <div className={styles.navigationCardTop}>
                  <div className={styles.navigationIcon}>
                    <Icon size={20} />
                  </div>

                  <ArrowRight
                    size={17}
                    className={styles.navigationArrow}
                  />
                </div>

                <div className={styles.navigationText}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                {item.count > 0 && (
                  <span className={styles.navigationCount}>
                    {formatNumber(item.count)} {item.countLabel}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
