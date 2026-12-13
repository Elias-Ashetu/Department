
import { Link } from "react-router-dom";

import {
  Users,
  GraduationCap,
  UserCheck,
  Clock,
  ArrowUpRight,
  ClipboardList,
  Megaphone,
  Activity,
  Building2,
} from "lucide-react";

import styles from "./DepartmentHeadDashboard.module.css";

const statistics = [
  {
    title: "Total Students",
    value: "—",
    description: "Students in your department",
    icon: Users,
    color: "blue",
  },
  {
    title: "Eligible Students",
    value: "—",
    description: "Students meeting requirements",
    icon: UserCheck,
    color: "green",
  },
  {
    title: "Pending Review",
    value: "—",
    description: "Students awaiting review",
    icon: Clock,
    color: "orange",
  },
  {
    title: "Placed Students",
    value: "—",
    description: "Successfully placed students",
    icon: GraduationCap,
    color: "purple",
  },
];

const quickLinks = [
  {
    title: "Manage Students",
    description: "View and manage students assigned to your department.",
    icon: Users,
    path: "/department-head/students",
  },
  {
    title: "Academic Performance",
    description: "Review student GPA and academic performance.",
    icon: GraduationCap,
    path: "/department-head/students",
  },
  {
    title: "Announcements",
    description: "View important university announcements.",
    icon: Megaphone,
    path: "/department-head/announcements",
  },
];

function DepartmentHeadDashboard() {
  return (
    <div className={styles.dashboard}>

      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome to your department management dashboard.
            Monitor students and departmental activities.
          </p>
        </div>

        <div className={styles.departmentBadge}>
          <Building2 size={17} />
          <span>Department Head</span>
        </div>
      </div>

      {/* Statistics */}
      <section className={styles.statisticsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Department Overview</h2>
            <p>Summary of your department's student records.</p>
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
                  <div className={`${styles.statIcon} ${styles[item.color]}`}>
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
            <p>Access your frequently used department features.</p>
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
            <p>Recent activities within your department.</p>
          </div>

          <Activity size={20} className={styles.activityHeaderIcon} />
        </div>

        <div className={styles.emptyActivity}>
          <div className={styles.emptyActivityIcon}>
            <ClipboardList size={27} />
          </div>

          <h3>No Recent Activities</h3>

          <p>
            Department activities will appear here when
            student records are updated or reviewed.
          </p>
        </div>
      </section>

    </div>
  );
}

export default DepartmentHeadDashboard;
