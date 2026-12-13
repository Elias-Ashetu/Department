
import { Link } from "react-router-dom";

import {
  Building2,
  Users,
  GraduationCap,
  Clock,
  ArrowUpRight,
  ClipboardList,
  Megaphone,
  Activity,
  UserCheck,
} from "lucide-react";

import styles from "./ScientificDirectorDashboard.module.css";

const statistics = [
  {
    title: "Total Departments",
    value: "—",
    description: "Departments under academic oversight",
    icon: Building2,
    color: "blue",
  },
  {
    title: "Total Students",
    value: "—",
    description: "Students across departments",
    icon: GraduationCap,
    color: "green",
  },
  {
    title: "Department Heads",
    value: "—",
    description: "Assigned department heads",
    icon: UserCheck,
    color: "purple",
  },
  {
    title: "Pending Reviews",
    value: "—",
    description: "Academic reviews awaiting attention",
    icon: Clock,
    color: "orange",
  },
];

const quickLinks = [
  {
    title: "Departments",
    description: "Monitor academic departments and their activities.",
    icon: Building2,
    path: "/scientific-director/departments",
  },
  {
    title: "Department Heads",
    description: "Review department head assignments and information.",
    icon: Users,
    path: "/scientific-director/department-heads",
  },
  {
    title: "Student Records",
    description: "Monitor student information and academic progress.",
    icon: GraduationCap,
    path: "/scientific-director/students",
  },
  {
    title: "Announcements",
    description: "View and manage important academic announcements.",
    icon: Megaphone,
    path: "/scientific-director/announcements",
  },
];

function ScientificDirectorDashboard() {
  return (
    <div className={styles.dashboard}>

      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome to the Scientific Director's Office.
            Monitor academic departments, student progress,
            and university academic activities.
          </p>
        </div>

        <div className={styles.directorBadge}>
          <Building2 size={17} />
          <span>Scientific Director</span>
        </div>
      </div>

      {/* Statistics */}
      <section className={styles.statisticsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Academic Overview</h2>
            <p>
              Overview of departments, students, and academic administration.
            </p>
          </div>
        </div>

        <div className={styles.statisticsGrid}>
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={styles.statCard}
              >
                <div className={styles.statTop}>
                  <div
                    className={`${styles.statIcon} ${styles[item.color]}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <div className={styles.statInfo}>
                  <h3>{item.value}</h3>
                  <p>{item.title}</p>
                  <span>{item.description}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Access */}
      <section className={styles.quickAccessSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Quick Access</h2>
            <p>
              Access frequently used academic management features.
            </p>
          </div>
        </div>

        <div className={styles.quickAccessGrid}>
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.path}
                className={styles.quickAccessCard}
              >
                <div className={styles.quickAccessIcon}>
                  <Icon size={22} />
                </div>

                <div className={styles.quickAccessInfo}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <ArrowUpRight
                  size={19}
                  className={styles.arrowIcon}
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activities */}
      <section className={styles.activitySection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Recent Activities</h2>
            <p>
              Recent academic and departmental activities.
            </p>
          </div>

          <Activity
            size={20}
            className={styles.activityHeaderIcon}
          />
        </div>

        <div className={styles.emptyActivity}>
          <div className={styles.emptyActivityIcon}>
            <ClipboardList size={27} />
          </div>

          <h3>No Recent Activities</h3>

          <p>
            Academic and departmental activities will appear
            here when new records, reviews, or updates are available.
          </p>
        </div>
      </section>

    </div>
  );
}

export default ScientificDirectorDashboard;
