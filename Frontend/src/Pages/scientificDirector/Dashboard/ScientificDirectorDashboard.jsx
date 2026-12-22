
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Users,
  GraduationCap,
  CalendarDays,
  ClipboardCheck,
  History,
  Award,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { getSelectionPeriods } from "../../../services/scientificDirector/selectionPeriodService";

import styles from "./ScientificDirectorDashboard.module.css";

const quickLinks = [
  {
    title: "Departments",
    description: "Manage university departments.",
    icon: Building2,
    path: "/scientific-director/departments",
  },
  {
    title: "Department Heads",
    description: "Manage department head assignments.",
    icon: Users,
    path: "/scientific-director/department-heads",
  },
  {
    title: "Students",
    description: "View student information.",
    icon: GraduationCap,
    path: "/scientific-director/students",
  },
  {
    title: "Selection Periods",
    description: "Create and manage selection periods.",
    icon: CalendarDays,
    path: "/scientific-director/selection-periods",
  },
  {
    title: "Submission Management",
    description: "Review coordinator allocation submissions.",
    icon: ClipboardCheck,
    path: "/scientific-director/allocation-submissions",
  },
  {
    title: "Review History",
    description: "Access allocation review records.",
    icon: History,
    path: "/scientific-director/allocation-review-history",
  },
  {
    title: "Final Allocations",
    description: "Manage approved final allocation versions.",
    icon: Award,
    path: "/scientific-director/final-allocations",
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

function ScientificDirectorDashboard() {
  const navigate = useNavigate();

  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH SELECTION PERIODS
  // ========================================

  const fetchPeriods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSelectionPeriods({});

      // Backend response:
      // response.data.data = selection periods
      // response.data.pagination = pagination

      const periodsData = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
          ? response.data
          : [];

      setPeriods(periodsData);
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

  // ========================================
  // SELECTION PERIOD STATISTICS
  // ========================================

  const periodCounts = useMemo(() => ({
    total: periods.length,

    active: periods.filter(
      (period) => period.status === "OPEN"
    ).length,

    upcoming: periods.filter(
      (period) => period.status === "UPCOMING"
    ).length,

    completed: periods.filter(
      (period) => period.status === "COMPLETED"
    ).length,
  }), [periods]);

  // ========================================
  // RECENT SELECTION PERIODS
  // ========================================

  const recentPeriods = useMemo(() => {
    return [...periods]
      .sort((a, b) => {
        const dateA = new Date(
          a.createdAt || a.preferenceStartDate || 0
        );

        const dateB = new Date(
          b.createdAt || b.preferenceStartDate || 0
        );

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [periods]);

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className={styles.page}>
      {/* WELCOME SECTION */}

      <section className={styles.welcomeSection}>
        <div>
          <span className={styles.eyebrow}>
            SCIENTIFIC DIRECTOR
          </span>

          <h1>Dashboard</h1>

          <p>
            Monitor academic selection activities and manage
            the department placement process.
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

      {/* STATISTICS */}

      <section className={styles.statsGrid}>
        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <CalendarDays size={21} />
          </div>

          <div>
            <span>Total Selection Periods</span>
            <strong>
              {loading ? "—" : periodCounts.total}
            </strong>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={`${styles.statIcon} ${styles.activeIcon}`}>
            <ClipboardCheck size={21} />
          </div>

          <div>
            <span>Open Periods</span>
            <strong>
              {loading ? "—" : periodCounts.active}
            </strong>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={`${styles.statIcon} ${styles.upcomingIcon}`}>
            <CalendarDays size={21} />
          </div>

          <div>
            <span>Upcoming Periods</span>
            <strong>
              {loading ? "—" : periodCounts.upcoming}
            </strong>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={`${styles.statIcon} ${styles.completedIcon}`}>
            <Award size={21} />
          </div>

          <div>
            <span>Completed Periods</span>
            <strong>
              {loading ? "—" : periodCounts.completed}
            </strong>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS */}

      <section className={styles.contentSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Quick Access</h2>
            <p>Navigate to your management activities.</p>
          </div>
        </div>

        <div className={styles.quickLinksGrid}>
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.title}
                className={styles.quickLink}
                onClick={() => navigate(item.path)}
              >
                <span className={styles.quickLinkIcon}>
                  <Icon size={20} />
                </span>

                <span className={styles.quickLinkContent}>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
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

      {/* RECENT SELECTION PERIODS */}

      <section className={styles.contentSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Recent Selection Periods</h2>
            <p>
              Latest selection periods available in the system.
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
            <AlertCircle size={18} />
            <span>{error}</span>

            <button type="button" onClick={fetchPeriods}>
              Try again
            </button>
          </div>
        )}

        {!error && loading && (
          <div className={styles.emptyState}>
            Loading selection periods...
          </div>
        )}

        {!error && !loading && recentPeriods.length === 0 && (
          <div className={styles.emptyState}>
            <CalendarDays size={25} />

            <strong>No selection periods found</strong>

            <span>
              Create a selection period to get started.
            </span>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/scientific-director/selection-periods/create"
                )
              }
            >
              Create Selection Period
            </button>
          </div>
        )}

        {!loading && recentPeriods.length > 0 && (
          <div className={styles.periodList}>
            {recentPeriods.map((period) => (
              <div
                className={styles.periodRow}
                key={period.id}
              >
                <div className={styles.periodInfo}>
                  <strong>
                    {period.name || "Unnamed selection period"}
                  </strong>

                  <span>
                    {period.type || "Selection"} ·{" "}
                    {formatDate(period.preferenceStartDate)}
                  </span>
                </div>

                <span
                  className={`${styles.status} ${
                    styles[
                      (period.status || "draft").toLowerCase()
                    ]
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
