
import { Link } from "react-router-dom";

import {
  UserRound,
  GraduationCap,
  ClipboardList,
  Award,
  ArrowRight,
  BookOpen,
  Bell,
  CircleCheck,
  Clock3,
} from "lucide-react";

import styles from "./StudentDashboard.module.css";

const statistics = [
  {
    title: "Academic Status",
    value: "Pending",
    description: "Your academic record status",
    icon: GraduationCap,
    color: "blue",
  },
  {
    title: "Department Selection",
    value: "Not Started",
    description: "Your selection progress",
    icon: ClipboardList,
    color: "purple",
  },
  {
    title: "Placement Status",
    value: "Pending",
    description: "Your department placement",
    icon: Award,
    color: "green",
  },
];

const quickActions = [
  {
    title: "My Profile",
    description: "View your personal and student information.",
    path: "/student/profile",
    icon: UserRound,
  },
  {
    title: "Academic Performance",
    description: "Review your academic results and GPA.",
    path: "/student/academic-performance",
    icon: GraduationCap,
  },
  {
    title: "Department Selection",
    description: "View available departments and submit your preferences.",
    path: "/student/department-selection",
    icon: ClipboardList,
  },
  {
    title: "Placement Result",
    description: "Check your department placement result.",
    path: "/student/placement-result",
    icon: Award,
  },
];

const StudentDashboard = () => {
  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <section className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>STUDENT PORTAL</span>
          <h2>Welcome to Your Dashboard</h2>
          <p>
            Manage your academic information, department selection,
            and placement activities.
          </p>
        </div>
      </section>

      {/* Statistics */}
      <section className={styles.statisticsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h3>Academic Overview</h3>
            <p>Your current academic and placement progress.</p>
          </div>
        </div>

        <div className={styles.statisticsGrid}>
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div className={styles.statCard} key={item.title}>
                <div className={styles.statTop}>
                  <div
                    className={`${styles.statIcon} ${
                      styles[item.color]
                    }`}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <div className={styles.statContent}>
                  <span>{item.title}</span>
                  <h3>{item.value}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Content */}
      <div className={styles.contentGrid}>
        {/* Quick Actions */}
        <section className={styles.quickActionsSection}>
          <div className={styles.sectionHeading}>
            <div>
              <h3>Quick Access</h3>
              <p>Access your most important student services.</p>
            </div>
          </div>

          <div className={styles.quickActionsGrid}>
            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  to={item.path}
                  className={styles.actionCard}
                  key={item.title}
                >
                  <div className={styles.actionIcon}>
                    <Icon size={21} />
                  </div>

                  <div className={styles.actionContent}>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>

                  <ArrowRight
                    size={18}
                    className={styles.actionArrow}
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Student Information */}
        <aside className={styles.sideContent}>
          <section className={styles.progressCard}>
            <div className={styles.sideHeading}>
              <div className={styles.sideIcon}>
                <BookOpen size={19} />
              </div>

              <div>
                <h3>Selection Progress</h3>
                <p>Department selection overview</p>
              </div>
            </div>

            <div className={styles.progressStatus}>
              <Clock3 size={18} />
              <div>
                <strong>Not Started</strong>
                <span>
                  Your department selection process has not started yet.
                </span>
              </div>
            </div>

            <Link
              to="/student/department-selection"
              className={styles.textLink}
            >
              View selection
              <ArrowRight size={16} />
            </Link>
          </section>

          <section className={styles.announcementCard}>
            <div className={styles.sideHeading}>
              <div className={styles.announcementIcon}>
                <Bell size={19} />
              </div>

              <div>
                <h3>Announcements</h3>
                <p>University updates</p>
              </div>
            </div>

            <div className={styles.emptyAnnouncements}>
              <div className={styles.emptyIcon}>
                <CircleCheck size={22} />
              </div>

              <strong>Stay informed</strong>
              <p>
                Important academic and department selection
                announcements will appear here.
              </p>
            </div>

            <Link
              to="/student/announcements"
              className={styles.textLink}
            >
              View announcements
              <ArrowRight size={16} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default StudentDashboard;
