
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  Clock,
  GraduationCap,
  RefreshCw,
  ArrowRight,
  BookOpen,
  Award,
} from "lucide-react";

import { getSelectionPeriods } from "../../../services/scientificDirector/selectionPeriodService.js";
import { getMyPreferences } from "../../../services/student/studentPreferenceService.js";

import styles from "./StudentDashboard.module.css";

const getResponseList = (response) => {
  const data = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.history)) return data.history;

  return [];
};

const formatDate = (date) => {
  if (!date) return "Not announced";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not announced";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDaysRemaining = (date) => {
  if (!date) return null;

  const deadline = new Date(date);
  if (Number.isNaN(deadline.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  deadline.setHours(0, 0, 0, 0);

  return Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
};

const StudentDashboard = () => {
  const [selectionPeriod, setSelectionPeriod] = useState(null);
  const [preferences, setPreferences] = useState([]);
  const [preferencesError, setPreferencesError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setPreferencesError("");

      const response = await getSelectionPeriods({
        status: "OPEN",
        page: 1,
        limit: 20,
      });

      const periods = getResponseList(response);
      const currentPeriod = periods[0] || null;

      setSelectionPeriod(currentPeriod);
      setPreferences([]);

      if (!currentPeriod) return;

      try {
        const preferenceResponse = await getMyPreferences({
          selectionPeriodId: currentPeriod.id,
          page: 1,
          limit: 20,
        });

        setPreferences(getResponseList(preferenceResponse));
      } catch (preferenceError) {
        console.error("Failed to load student preferences:", preferenceError);
        setPreferencesError("Preference information is currently unavailable.");
      }
    } catch (err) {
      console.error("Failed to load student dashboard:", err);
      setError(err.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const preferenceLimit = selectionPeriod?.maxPreferences || 0;
  const submittedCount = preferences.length;
  const preferencePercentage = preferenceLimit
    ? Math.min((submittedCount / preferenceLimit) * 100, 100)
    : 0;

  const deadline = selectionPeriod?.preferenceEndDate;
  const daysRemaining = getDaysRemaining(deadline);

  const getDeadlineMessage = () => {
    if (daysRemaining === null) return "Deadline not announced";
    if (daysRemaining < 0) return "Preference submission period has ended";
    if (daysRemaining === 0) return "Preference deadline is today";
    if (daysRemaining === 1) return "1 day remaining";

    return `${daysRemaining} days remaining`;
  };

  if (loading) {
    return (
      <div className={styles.stateContainer}>
        <RefreshCw className={styles.spinner} size={26} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.stateContainer}>
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button
          type="button"
          className={styles.retryButton}
          onClick={loadDashboard}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.welcomeSection}>
        <div>
          <span className={styles.welcomeLabel}>STUDENT PORTAL</span>
          <h2>Welcome to Your Dashboard</h2>
          <p>
            Manage your department preferences and stay updated on your
            selection process.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={loadDashboard}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Selection Period</span>
            <strong>
              {selectionPeriod?.name || "No open period"}
            </strong>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Submitted Preferences</span>
            <strong>
              {preferencesError
                ? "Unavailable"
                : `${submittedCount}${preferenceLimit ? ` / ${preferenceLimit}` : ""}`}
            </strong>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <Clock size={21} />
          </div>
          <div>
            <span>Preference Deadline</span>
            <strong>
              {selectionPeriod
                ? formatDate(selectionPeriod.preferenceEndDate)
                : "Not available"}
            </strong>
          </div>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <section className={styles.mainSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h3>Current Selection Period</h3>
              <p>Your active department selection information</p>
            </div>

            {selectionPeriod && (
              <span className={styles.statusBadge}>
                {selectionPeriod.status}
              </span>
            )}
          </div>

          {selectionPeriod ? (
            <div className={styles.periodContent}>
              <h4>{selectionPeriod.name}</h4>

              {selectionPeriod.description && (
                <p className={styles.periodDescription}>
                  {selectionPeriod.description}
                </p>
              )}

              <div className={styles.dateGrid}>
                <div className={styles.dateItem}>
                  <span>Preference Starts</span>
                  <strong>
                    {formatDate(selectionPeriod.preferenceStartDate)}
                  </strong>
                </div>

                <div className={styles.dateItem}>
                  <span>Preference Ends</span>
                  <strong>
                    {formatDate(selectionPeriod.preferenceEndDate)}
                  </strong>
                </div>

                <div className={styles.dateItem}>
                  <span>Late Preference Starts</span>
                  <strong>
                    {formatDate(selectionPeriod.latePreferenceStartDate)}
                  </strong>
                </div>

                <div className={styles.dateItem}>
                  <span>Late Preference Ends</span>
                  <strong>
                    {formatDate(selectionPeriod.latePreferenceEndDate)}
                  </strong>
                </div>
              </div>

              <div className={styles.deadlineNotice}>
                <Clock size={18} />
                <span>{getDeadlineMessage()}</span>
              </div>
            </div>
          ) : (
            <div className={styles.emptyPeriod}>
              <CalendarDays size={30} />
              <h4>No Open Selection Period</h4>
              <p>
                There is currently no open department selection period.
                Check again later for updates.
              </p>
            </div>
          )}
        </section>

        <section className={styles.preferenceSection}>
          <div className={styles.sectionHeader}>
            <div>
              <h3>My Preferences</h3>
              <p>Your department preference progress</p>
            </div>
            <ClipboardList size={21} />
          </div>

          {preferencesError ? (
            <p className={styles.inlineError}>{preferencesError}</p>
          ) : selectionPeriod ? (
            <>
              <div className={styles.preferenceCount}>
                <strong>{submittedCount}</strong>
                <span>
                  {preferenceLimit
                    ? `of ${preferenceLimit} preferences submitted`
                    : "preferences submitted"}
                </span>
              </div>

              {preferenceLimit > 0 && (
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressBar}
                    style={{ width: `${preferencePercentage}%` }}
                  />
                </div>
              )}

              <p className={styles.preferenceMessage}>
                {submittedCount > 0
                  ? "Your preferences have been submitted for this selection period."
                  : "You have not submitted preferences for this selection period yet."}
              </p>

              <Link
                to="/student/my-preferences"
                className={styles.primaryLink}
              >
                {submittedCount > 0
                  ? "Manage Preferences"
                  : "Submit Preferences"}
                <ArrowRight size={17} />
              </Link>
            </>
          ) : (
            <p className={styles.preferenceMessage}>
              Preference submission will be available when a selection
              period opens.
            </p>
          )}
        </section>
      </div>

      <section className={styles.quickActions}>
        <div className={styles.sectionHeader}>
          <div>
            <h3>Quick Actions</h3>
            <p>Access your important student services</p>
          </div>
        </div>

        <div className={styles.actionGrid}>
          <Link to="/student/my-preferences" className={styles.actionItem}>
            <ClipboardList size={22} />
            <div>
              <strong>Submit Preferences</strong>
              <span>Select your preferred departments</span>
            </div>
            <ArrowRight size={17} />
          </Link>

          <Link
            to="/student/my-preferences/submitted"
            className={styles.actionItem}
          >
            <BookOpen size={22} />
            <div>
              <strong>My Submitted Preferences</strong>
              <span>Review your submitted choices</span>
            </div>
            <ArrowRight size={17} />
          </Link>

          <Link
            to="/student/placement-result"
            className={styles.actionItem}
          >
            <Award size={22} />
            <div>
              <strong>Placement Result</strong>
              <span>View your published allocation</span>
            </div>
            <ArrowRight size={17} />
          </Link>

          <Link to="/student/profile" className={styles.actionItem}>
            <GraduationCap size={22} />
            <div>
              <strong>My Profile</strong>
              <span>View your student information</span>
            </div>
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;
