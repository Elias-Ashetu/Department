
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileCheck2,
  History,
  Layers3,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Users,
  Workflow,
  XCircle,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowByPeriod,
} from "../../../services/coordinator/allocationWorkflowService";

import styles from "./AllocationWorkflow.module.css";

const WORKFLOW_LINKS = [
  {
    title: "Department Configurations",
    description: "Review department capacity proposals and approval statuses.",
    path: "department-configurations",
    icon: Building2,
  },
  {
    title: "Failed Allocation Runs",
    description: "Inspect failed allocation executions and their error messages.",
    path: "failed-runs",
    icon: AlertCircle,
  },
  {
    title: "Submission Overview",
    description: "Monitor submitted allocation results and review decisions.",
    path: "submissions",
    icon: FileCheck2,
  },
  {
    title: "Publication History",
    description: "Review final allocation versions and publication events.",
    path: "publication-history",
    icon: History,
  },
  {
    title: "Allocation Statistics",
    description: "View allocation results and student distribution statistics.",
    path: "/coordinator/allocation-statistics",
    icon: BarChart3,
    absolute: true,
  },
];

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatStatus = (value) => {
  if (!value) return "Not available";

  if (typeof value === "object") {
    value = value.name || value.status || "";
  }

  if (typeof value !== "string") return "Not available";

  return value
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
  const normalized = String(
    typeof status === "object"
      ? status?.status || ""
      : status || "",
  ).toUpperCase();

  if (
    ["COMPLETED", "APPROVED", "PUBLISHED", "ACTIVE", "SUCCESS"].includes(
      normalized,
    )
  ) {
    return styles.statusSuccess;
  }

  if (
    ["FAILED", "REJECTED", "CANCELLED", "WITHDRAWN"].includes(normalized)
  ) {
    return styles.statusDanger;
  }

  if (
    ["PENDING", "PENDING_APPROVAL", "RUNNING", "OPEN", "DRAFT"].includes(
      normalized,
    )
  ) {
    return styles.statusWarning;
  }

  return styles.statusNeutral;
};

function StatusBadge({ status, fallback = "Not available" }) {
  return (
    <span className={`${styles.statusBadge} ${getStatusClass(status)}`}>
      {status ? formatStatus(status) : fallback}
    </span>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  description,
  tone = "default",
}) {
  return (
    <div className={styles.metricCard}>
      <div className={`${styles.metricIcon} ${styles[`metric${tone}`]}`}>
        <Icon size={20} />
      </div>

      <div className={styles.metricContent}>
        <span className={styles.metricLabel}>{label}</span>
        <strong className={styles.metricValue}>
          {getDisplayValue(value, "0")}
        </strong>
        {description && (
          <span className={styles.metricDescription}>{description}</span>
        )}
      </div>
    </div>
  );
}

function WorkflowStage({ title, description, status, date, icon: Icon }) {
  return (
    <div className={styles.workflowStage}>
      <div className={styles.stageIcon}>
        <Icon size={18} />
      </div>

      <div className={styles.stageContent}>
        <div className={styles.stageHeading}>
          <strong>{title}</strong>
          <StatusBadge status={status} />
        </div>

        <p>{description}</p>

        {date && <span className={styles.stageDate}>{date}</span>}
      </div>
    </div>
  );
}

export default function AllocationWorkflow() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [overview, setOverview] = useState(null);
  const [workflow, setWorkflow] = useState(null);

  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || "",
  );

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingWorkflow, setLoadingWorkflow] = useState(false);
  const [error, setError] = useState("");

  const periods = useMemo(
    () => (Array.isArray(overview?.periods) ? overview.periods : []),
    [overview],
  );

  const summary = overview?.summary || {};
  const workflowSummary = summary?.workflowSummary || {};

  const loadOverview = useCallback(async () => {
    try {
      setLoadingOverview(true);
      setError("");

      const data = await getAllocationWorkflowOverview();

      setOverview(data || {});

      const availablePeriods = Array.isArray(data?.periods)
        ? data.periods
        : [];

      const queryPeriodId = searchParams.get("selectionPeriodId");

      const periodExists = availablePeriods.some(
        (item) => item.id === queryPeriodId,
      );

      const nextPeriodId = periodExists
        ? queryPeriodId
        : availablePeriods[0]?.id || "";

      setSelectedPeriodId(nextPeriodId);

      if (nextPeriodId !== queryPeriodId) {
        const nextParams = new URLSearchParams(searchParams);

        if (nextPeriodId) {
          nextParams.set("selectionPeriodId", nextPeriodId);
        } else {
          nextParams.delete("selectionPeriodId");
        }

        setSearchParams(nextParams, { replace: true });
      }
    } catch (err) {
      setError(
        err?.message || "Unable to load the allocation workflow overview.",
      );
    } finally {
      setLoadingOverview(false);
    }
  }, [searchParams, setSearchParams]);

  const loadWorkflow = useCallback(async (periodId) => {
    if (!periodId) {
      setWorkflow(null);
      return;
    }

    try {
      setLoadingWorkflow(true);
      setError("");

      const data = await getAllocationWorkflowByPeriod(periodId);

      setWorkflow(data || null);
    } catch (err) {
      setWorkflow(null);
      setError(
        err?.message || "Unable to load the selected allocation workflow.",
      );
    } finally {
      setLoadingWorkflow(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (selectedPeriodId) {
      loadWorkflow(selectedPeriodId);
    } else if (!loadingOverview) {
      setWorkflow(null);
    }
  }, [selectedPeriodId, loadWorkflow, loadingOverview]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);

    const nextParams = new URLSearchParams(searchParams);

    if (periodId) {
      nextParams.set("selectionPeriodId", periodId);
    } else {
      nextParams.delete("selectionPeriodId");
    }

    setSearchParams(nextParams);
  };

  const handleRefresh = () => {
    loadOverview();

    if (selectedPeriodId) {
      loadWorkflow(selectedPeriodId);
    }
  };

  const period = workflow?.selectionPeriod || {};
  const departmentConfiguration = workflow?.departmentConfiguration || {};
  const scoringConfiguration = workflow?.scoringConfiguration || {};

  const allocationRuns = Array.isArray(workflow?.allocationRuns)
    ? workflow.allocationRuns
    : [];

  const latestRun = workflow?.latestRun || allocationRuns[0] || null;
  const latestSubmission = workflow?.latestSubmission || null;
  const latestFinalVersion = workflow?.latestFinalVersion || null;

  const departmentStats = {
    total: departmentConfiguration.total ?? 0,
    approved: departmentConfiguration.approved ?? 0,
    pendingApproval: departmentConfiguration.pendingApproval ?? 0,
    rejected: departmentConfiguration.rejected ?? 0,
    draft: departmentConfiguration.draft ?? 0,
  };

  const hasScoringConfiguration =
    scoringConfiguration &&
    Object.keys(scoringConfiguration).length > 0;

  const allocationCount = allocationRuns.length;

  const workflowStages = [
    {
      title: "Department Configurations",
      description: `${departmentStats.approved} approved of ${departmentStats.total} configurations.`,
      status:
        departmentStats.total > 0 &&
        departmentStats.approved === departmentStats.total
          ? "APPROVED"
          : departmentStats.pendingApproval > 0
            ? "PENDING_APPROVAL"
            : departmentStats.total > 0
              ? "DRAFT"
              : null,
      icon: Building2,
    },
    {
      title: "Scoring Configuration",
      description: hasScoringConfiguration
        ? `GPA weight: ${Number(scoringConfiguration.gpaWeight ?? 0)}% · Preference weight: ${Number(scoringConfiguration.preferenceWeight ?? 0)}%.`
        : "Scoring rules have not been configured for this selection period.",
      status: hasScoringConfiguration ? "COMPLETED" : "DRAFT",
      icon: Settings2,
    },
    {
      title: "Allocation Execution",
      description: latestRun
        ? `Run #${latestRun.runNumber ?? "—"} · ${allocationCount} total run(s).`
        : "No allocation run has been created for this selection period.",
      status: latestRun?.status || "NOT_STARTED",
      date: latestRun?.completedAt
        ? `Last completed: ${formatDate(latestRun.completedAt)}`
        : latestRun?.createdAt
          ? `Created: ${formatDate(latestRun.createdAt)}`
          : null,
      icon: Activity,
    },
    {
      title: "Allocation Submission",
      description: latestSubmission
        ? `Submission #${latestSubmission.submissionNumber ?? "—"}.`
        : "No allocation result has been submitted for review.",
      status: latestSubmission?.status || "NOT_SUBMITTED",
      date: latestSubmission?.submittedAt
        ? `Submitted: ${formatDate(latestSubmission.submittedAt)}`
        : null,
      icon: FileCheck2,
    },
    {
      title: "Final Allocation Publication",
      description: latestFinalVersion
        ? `Final allocation version ${latestFinalVersion.versionNumber ?? "—"}.`
        : "No final allocation version has been created.",
      status: latestFinalVersion?.status || "NOT_PUBLISHED",
      date: latestFinalVersion?.approvedAt
        ? `Approved: ${formatDate(latestFinalVersion.approvedAt)}`
        : null,
      icon: ShieldCheck,
    },
  ];

  if (loadingOverview && !overview) {
    return (
      <div className={styles.page}>
        <div className={styles.stateContainer}>
          <RefreshCw className={styles.loadingIcon} size={28} />
          <h3>Loading allocation workflow</h3>
          <p>Please wait while the workflow information is retrieved.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>
            <span>Coordinator</span>
            <span>/</span>
            <span>Allocation Management</span>
          </div>

          <div className={styles.titleRow}>
            <div className={styles.titleIcon}>
              <Workflow size={23} />
            </div>

            <div>
              <h1>Allocation Workflow</h1>
              <p>
                Monitor and manage the department allocation process from
                configuration to final publication.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loadingOverview || loadingWorkflow}
        >
          <RefreshCw
            size={16}
            className={
              loadingOverview || loadingWorkflow ? styles.spinning : ""
            }
          />
          Refresh
        </button>
      </header>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={handleRefresh}>
            Try again
          </button>
        </div>
      )}

      <section className={styles.summaryGrid}>
        <MetricCard
          icon={Users}
          label="Total Students"
          value={summary.totalStudents}
          description={`${summary.activeStudents ?? 0} active students`}
          tone="blue"
        />

        <MetricCard
          icon={Building2}
          label="Active Departments"
          value={summary.activeDepartments}
          description={`${summary.totalDepartments ?? 0} total departments`}
          tone="purple"
        />

        <MetricCard
          icon={CalendarDays}
          label="Selection Periods"
          value={workflowSummary.totalSelectionPeriods}
          description={`${workflowSummary.openSelectionPeriods ?? 0} currently open`}
          tone="teal"
        />

        <MetricCard
          icon={Layers3}
          label="Periods With Runs"
          value={workflowSummary.periodsWithAllocationRuns}
          description={`${workflowSummary.runningAllocationRuns ?? 0} running allocation(s)`}
          tone="orange"
        />
      </section>

      <section className={styles.periodSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Selection Period Workflow</h2>
            <p>Select a period to view its allocation progress.</p>
          </div>

          <div className={styles.periodSelector}>
            <label htmlFor="selection-period">Selection period</label>

            <select
              id="selection-period"
              value={selectedPeriodId}
              onChange={handlePeriodChange}
              disabled={periods.length === 0}
            >
              {periods.length === 0 && (
                <option value="">No selection periods available</option>
              )}

              {periods.map((item) => (
                <option key={item.id} value={item.id}>
                  {getDisplayValue(item.name, "Unnamed selection period")}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingWorkflow ? (
          <div className={styles.inlineLoading}>
            <RefreshCw size={19} className={styles.spinning} />
            Loading selected period workflow...
          </div>
        ) : !selectedPeriodId ? (
          <div className={styles.emptyState}>
            <CalendarDays size={30} />
            <h3>No selection period available</h3>
            <p>
              Create or configure a selection period to begin monitoring its
              allocation workflow.
            </p>
          </div>
        ) : workflow ? (
          <>
            <div className={styles.periodOverview}>
              <div className={styles.periodMainInfo}>
                <div>
                  <span className={styles.overline}>Selected period</span>
                  <h3>{getDisplayValue(period.name, "Selection Period")}</h3>

                  <div className={styles.periodMeta}>
                    {period.type && (
                      <span>{formatStatus(period.type)}</span>
                    )}

                    {period.academicYear && (
                      <span>
                        {getDisplayValue(
                          period.academicYear,
                          "Academic year",
                        )}
                      </span>
                    )}

                    {period.requiredGpaStage && (
                      <span>
                        GPA: {formatStatus(period.requiredGpaStage)}
                      </span>
                    )}
                  </div>
                </div>

                <StatusBadge status={period.status} />
              </div>

              <div className={styles.periodFacts}>
                <div>
                  <span>Maximum preferences</span>
                  <strong>{getDisplayValue(period.maxPreferences, "—")}</strong>
                </div>

                <div>
                  <span>Allocation runs</span>
                  <strong>{allocationCount}</strong>
                </div>

                <div>
                  <span>Last run</span>
                  <strong>
                    {latestRun?.runNumber
                      ? `#${latestRun.runNumber}`
                      : "Not started"}
                  </strong>
                </div>
              </div>
            </div>

            <div className={styles.workflowMetrics}>
              <MetricCard
                icon={Building2}
                label="Approved Configurations"
                value={departmentStats.approved}
                description={`${departmentStats.total} total configurations`}
                tone="blue"
              />

              <MetricCard
                icon={Clock3}
                label="Pending Approvals"
                value={departmentStats.pendingApproval}
                description={`${departmentStats.draft} draft configuration(s)`}
                tone="orange"
              />

              <MetricCard
                icon={Activity}
                label="Allocation Runs"
                value={allocationCount}
                description={
                  latestRun
                    ? `Latest run: ${formatStatus(latestRun.status)}`
                    : "No runs created"
                }
                tone="purple"
              />

              <MetricCard
                icon={CheckCircle2}
                label="Final Version"
                value={
                  latestFinalVersion
                    ? `v${latestFinalVersion.versionNumber}`
                    : "—"
                }
                description={
                  latestFinalVersion
                    ? formatStatus(latestFinalVersion.status)
                    : "Not available"
                }
                tone="teal"
              />
            </div>

            <div className={styles.workflowGrid}>
              <section className={styles.workflowPanel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h3>Workflow Progress</h3>
                    <p>Current status of each allocation stage.</p>
                  </div>
                </div>

                <div className={styles.timeline}>
                  {workflowStages.map((stage) => (
                    <WorkflowStage key={stage.title} {...stage} />
                  ))}
                </div>
              </section>

              <section className={styles.workflowPanel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h3>Latest Allocation Run</h3>
                    <p>Most recent execution for this selection period.</p>
                  </div>
                </div>

                {latestRun ? (
                  <div className={styles.latestRun}>
                    <div className={styles.runTop}>
                      <div className={styles.runNumber}>
                        <Activity size={19} />
                        <strong>
                          Run #{latestRun.runNumber ?? "—"}
                        </strong>
                      </div>

                      <StatusBadge status={latestRun.status} />
                    </div>

                    <div className={styles.runFacts}>
                      <div>
                        <span>Created</span>
                        <strong>{formatDate(latestRun.createdAt)}</strong>
                      </div>

                      <div>
                        <span>Completed</span>
                        <strong>{formatDate(latestRun.completedAt)}</strong>
                      </div>

                      <div>
                        <span>Student results</span>
                        <strong>{latestRun._count?.results ?? "—"}</strong>
                      </div>

                      <div>
                        <span>Evaluations</span>
                        <strong>
                          {latestRun._count?.candidateEvaluations ?? "—"}
                        </strong>
                      </div>
                    </div>

                    {latestRun.failureReason && (
                      <div className={styles.failureMessage}>
                        <XCircle size={17} />
                        <span>{latestRun.failureReason}</span>
                      </div>
                    )}

                    <Link
                      to={`/coordinator/allocation-runs/${latestRun.id}`}
                      className={styles.textLink}
                    >
                      View allocation run <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : (
                  <div className={styles.panelEmpty}>
                    <Activity size={25} />
                    <strong>No allocation runs yet</strong>
                    <p>
                      An allocation run will appear here after one is created.
                    </p>

                    <Link
                      to="/coordinator/allocation-runs"
                      className={styles.textLink}
                    >
                      Go to allocation runs <ArrowRight size={15} />
                    </Link>
                  </div>
                )}

                <div className={styles.panelDivider} />

                <div className={styles.reviewSummary}>
                  <div>
                    <span>Latest submission</span>
                    <strong>
                      {latestSubmission
                        ? `Submission #${latestSubmission.submissionNumber ?? "—"}`
                        : "No submission"}
                    </strong>
                  </div>

                  <StatusBadge
                    status={latestSubmission?.status || "NOT_SUBMITTED"}
                  />
                </div>

                <div className={styles.reviewSummary}>
                  <div>
                    <span>Final allocation version</span>
                    <strong>
                      {latestFinalVersion
                        ? `Version ${latestFinalVersion.versionNumber}`
                        : "No final version"}
                    </strong>
                  </div>

                  <StatusBadge
                    status={latestFinalVersion?.status || "NOT_PUBLISHED"}
                  />
                </div>
              </section>
            </div>
          </>
        ) : (
          <div className={styles.emptyState}>
            <AlertCircle size={30} />
            <h3>Workflow information unavailable</h3>
            <p>
              The workflow details for this selection period could not be
              retrieved.
            </p>

            <button
              type="button"
              onClick={() => loadWorkflow(selectedPeriodId)}
            >
              Retry
            </button>
          </div>
        )}
      </section>

      <section className={styles.quickLinksSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Workflow Management</h2>
            <p>
              Open a dedicated page to manage and review each workflow area.
            </p>
          </div>
        </div>

        <div className={styles.quickLinksGrid}>
          {WORKFLOW_LINKS.map((item) => {
            const Icon = item.icon;

            const destination = item.absolute
              ? `${item.path}?selectionPeriodId=${selectedPeriodId}`
              : `/coordinator/allocation-workflow/${item.path}?selectionPeriodId=${selectedPeriodId}`;

            return (
              <Link
                key={item.path}
                to={destination}
                className={styles.quickLink}
              >
                <div className={styles.quickLinkIcon}>
                  <Icon size={20} />
                </div>

                <div className={styles.quickLinkContent}>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>

                <ArrowRight
                  size={17}
                  className={styles.quickLinkArrow}
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
