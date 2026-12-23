
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileBarChart,
  FilePlus2,
  History,
  RefreshCw,
  Settings2,
  AlertCircle,
} from "lucide-react";

import { getSelectionPeriods } from "../../../services/scientificDirector/selectionPeriodService";

import styles from "./ScientificDirectorDashboard.module.css";

const quickLinks = [
  {
    group: "Selection Management",
    title: "Selection Periods",
    description: "Create, schedule, and manage university selection periods.",
    icon: CalendarDays,
    path: "/scientific-director/selection-periods",
  },
  {
    group: "Scoring Configuration",
    title: "Configuration",
    description: "Manage the rules used to calculate student allocation scores.",
    icon: Settings2,
    path: "/scientific-director/scoring-configurations",
  },
  {
    group: "Scoring Configuration",
    title: "Create Configuration",
    description: "Set up a new scoring configuration for allocation.",
    icon: FilePlus2,
    path: "/scientific-director/scoring-configurations/create",
  },
  {
    group: "Scoring Configuration",
    title: "Configuration Summary",
    description: "Review scoring rules and configuration details.",
    icon: BookOpen,
    path: "/scientific-director/scoring-configurations/summary",
  },
  {
    group: "Allocation Management",
    title: "Submission Management",
    description: "Review and process coordinator allocation submissions.",
    icon: ClipboardCheck,
    path: "/scientific-director/allocation-submissions",
  },
  {
    group: "Allocation Management",
    title: "Review History",
    description: "Track previous allocation reviews and decisions.",
    icon: History,
    path: "/scientific-director/allocation-review-history",
  },
  {
    group: "Allocation Management",
    title: "Final Allocations",
    description: "Manage approved and published allocation versions.",
    icon: Award,
    path: "/scientific-director/final-allocations",
  },
  {
    group: "Reporting",
    title: "Department Report",
    description: "Monitor department capacity, allocation, and placement.",
    icon: FileBarChart,
    path: "/scientific-director/department-reports",
  },
];

const statusLabels = {
  DRAFT: "Draft",
  UPCOMING: "Upcoming",
  OPEN: "Open",
  CLOSED: "Closed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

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

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not set";

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getPeriodDate = (period) => {
  const date =
    period.createdAt ||
    period.preferenceStartDate ||
    period.startDate;

  const parsed = date ? new Date(date).getTime() : 0;

  return Number.isNaN(parsed) ? 0 : parsed;
};

function ScientificDirectorDashboard() {
  const navigate = useNavigate();

  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPeriods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      setPeriods(getSelectionPeriodList(response));
    } catch (err) {
      setError(
        err.message || "Unable to load selection periods."
      );
      setPeriods([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPeriods();
  }, [fetchPeriods]);

  const periodCounts = useMemo(
    () => ({
      total: periods.length,
      open: periods.filter(
        (period) => period.status === "OPEN"
      ).length,
      upcoming: periods.filter(
        (period) => period.status === "UPCOMING"
      ).length,
      completed: periods.filter(
        (period) => period.status === "COMPLETED"
      ).length,
    }),
    [periods]
  );

  const recentPeriods = useMemo(
    () =>
      [...periods]
        .sort((a, b) => getPeriodDate(b) - getPeriodDate(a))
        .slice(0, 5),
    [periods]
  );

  return (
    <main className={styles.page}>
      {/* Welcome */}
      <section className={styles.welcomeSection}>
        <div className={styles.welcomeContent}>
          <span className={styles.eyebrow}>
            UNIVERSITY ALLOCATION MANAGEMENT
          </span>

          <h1>Scientific Director Dashboard</h1>

          <p>
            Oversee student selection, allocation decisions,
            scoring configurations, and department placement
            across the university.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={fetchPeriods}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? styles.spinning : ""}
          />
          Refresh
        </button>
      </section>

      {/* Selection statistics */}
      <section className={styles.statsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Selection Overview</h2>
            <p>
              A summary of university selection period activities.
            </p>
          </div>
        </div>

        <div className={styles.statsGrid}>
          <article className={styles.statItem}>
            <div className={styles.statIcon}>
              <CalendarDays size={21} />
            </div>

            <div className={styles.statContent}>
              <span>Total Selection Periods</span>
              <strong>{loading ? "—" : periodCounts.total}</strong>
            </div>
          </article>

          <article className={styles.statItem}>
            <div className={`${styles.statIcon} ${styles.openIcon}`}>
              <Activity size={21} />
            </div>

            <div className={styles.statContent}>
              <span>Open Periods</span>
              <strong>{loading ? "—" : periodCounts.open}</strong>
            </div>
          </article>

          <article className={styles.statItem}>
            <div className={`${styles.statIcon} ${styles.upcomingIcon}`}>
              <CalendarDays size={21} />
            </div>

            <div className={styles.statContent}>
              <span>Upcoming Periods</span>
              <strong>{loading ? "—" : periodCounts.upcoming}</strong>
            </div>
          </article>

          <article className={styles.statItem}>
            <div className={`${styles.statIcon} ${styles.completedIcon}`}>
              <CheckCircle2 size={21} />
            </div>

            <div className={styles.statContent}>
              <span>Completed Periods</span>
              <strong>{loading ? "—" : periodCounts.completed}</strong>
            </div>
          </article>
        </div>
      </section>

      {/* Management areas */}
      <section className={styles.contentSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Management Areas</h2>
            <p>
              Access the core responsibilities of the Scientific Director.
            </p>
          </div>

          <span className={styles.areaCount}>
            {quickLinks.length} areas
          </span>
        </div>

        <div className={styles.quickLinksGrid}>
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.path}
                className={styles.quickLink}
                onClick={() => navigate(item.path)}
              >
                <span className={styles.quickLinkIcon}>
                  <Icon size={20} />
                </span>

                <span className={styles.quickLinkContent}>
                  <small className={styles.quickLinkGroup}>
                    {item.group}
                  </small>

                  <strong>{item.title}</strong>

                  <span>{item.description}</span>
                </span>

                <ArrowRight
                  size={17}
                  className={styles.quickLinkArrow}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent selection periods */}
      <section className={styles.contentSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Recent Selection Periods</h2>
            <p>
              Monitor the latest selection periods and their current status.
            </p>
          </div>

          <button
            type="button"
            className={styles.viewAllButton}
            onClick={() =>
              navigate("/scientific-director/selection-periods")
            }
          >
            View all <ArrowRight size={15} />
          </button>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            <AlertCircle size={19} />
            <span>{error}</span>

            <button type="button" onClick={fetchPeriods}>
              Try again
            </button>
          </div>
        )}

        {!error && loading && (
          <div className={styles.emptyState}>
            <RefreshCw size={20} className={styles.spinning} />
            <span>Loading selection periods...</span>
          </div>
        )}

        {!error && !loading && recentPeriods.length === 0 && (
          <div className={styles.emptyState}>
            <CalendarDays size={27} />

            <strong>No selection periods found</strong>

            <span>
              Create a selection period to get started.
            </span>

            <button
              type="button"
              onClick={() =>
                navigate("/scientific-director/selection-periods")
              }
            >
              View Selection Periods
            </button>
          </div>
        )}

        {!loading && !error && recentPeriods.length > 0 && (
          <div className={styles.periodList}>
            {recentPeriods.map((period) => (
              <div className={styles.periodRow} key={period.id}>
                <div className={styles.periodInfo}>
                  <strong>
                    {period.name || "Unnamed selection period"}
                  </strong>

                  <span>
                    {period.type || "Selection"}
                    <span className={styles.separator}>·</span>
                    {formatDate(
                      period.preferenceStartDate || period.startDate
                    )}
                  </span>
                </div>

                <span
                  className={`${styles.status} ${
                    styles[(period.status || "draft").toLowerCase()] || ""
                  }`}
                >
                  {statusLabels[period.status] ||
                    period.status ||
                    "Unknown"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default ScientificDirectorDashboard;
