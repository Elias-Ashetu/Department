
import { useCallback, useEffect, useState } from "react";

import {
  Users,
  GraduationCap,
  UserCheck,
  UserX,
  Building2,
  BookOpen,
  ShieldCheck,
  Briefcase,
  ClipboardList,
  UserCog,
  Network,
} from "lucide-react";

import { getAdminDashboard } from "../../services/admin/adminDashboardService.js";
import styles from "./AdminDashboard.module.css";

function AdminDashboard() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminDashboard();
      setStatistics(result.data);
    } catch (err) {
      console.error("Fetch dashboard error:", err);
      setError(err.message || "Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className={styles["dashboard-message"]}>
        Loading dashboard statistics...
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles["dashboard-error"]}>
        <p>{error}</p>
        <button type="button" onClick={fetchDashboard}>
          Retry
        </button>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className={styles["dashboard-message"]}>
        No dashboard statistics available.
      </div>
    );
  }

  const { users, university } = statistics;

  // Summary Statistics
  const summaryCards = [
    {
      title: "Total Users",
      value: users.total,
      description: "All registered users",
      icon: Users,
    },
    {
      title: "Total Students",
      value: users.students,
      description: "Registered students",
      icon: GraduationCap,
    },
    {
      title: "Active Users",
      value: users.active,
      description: "Currently active accounts",
      icon: UserCheck,
    },
    {
      title: "Inactive Users",
      value: users.inactive,
      description: "Inactive accounts",
      icon: UserX,
    },
    {
      title: "Total Campuses",
      value: university.campuses,
      description: "Registered campuses",
      icon: Building2,
    },
    {
      title: "Total Departments",
      value: university.departments,
      description: "Registered departments",
      icon: BookOpen,
    },
  ];

  // Users by Role
  const roleStatistics = [
    {
      label: "Administrators",
      value: users.admins,
      icon: ShieldCheck,
    },
    {
      label: "Deans",
      value: users.deans,
      icon: Briefcase,
    },
    {
      label: "Coordinators",
      value: users.coordinators,
      icon: ClipboardList,
    },
    {
      label: "Department Heads",
      value: users.departmentHeads,
      icon: UserCog,
    },
    {
      label: "Scientific Director",
      value: users.scientificDirectors,
      icon: Network,
    },
    {
      label: "Students",
      value: users.students,
      icon: GraduationCap,
    },
  ];

  return (
    <div className={styles["admin-dashboard"]}>
      {/* Welcome Section */}
      <div className={styles["dashboard-welcome"]}>
        <h1>Welcome, Administrator!</h1>
        <p>
          Manage the Wollega University freshman
          department selection system.
        </p>
      </div>

      {/* Summary Statistics */}
      <div className={styles["dashboard-stats"]}>
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className={styles["stat-card"]} key={card.title}>
              <div className={styles["stat-card-header"]}>
                <h3>{card.title}</h3>

                <div className={styles["stat-icon"]}>
                  <Icon size={23} strokeWidth={1.8} />
                </div>
              </div>

              <h2>{card.value ?? 0}</h2>
              <p>{card.description}</p>
            </div>
          );
        })}
      </div>

      {/* User Distribution */}
      <div className={styles["dashboard-roles"]}>
        <h2>Users by Role</h2>

        <div className={styles["role-grid"]}>
          {roleStatistics.map((role) => {
            const Icon = role.icon;

            return (
              <div className={styles["role-card"]} key={role.label}>
                <div className={styles["role-icon"]}>
                  <Icon size={25} strokeWidth={1.8} />
                </div>

                <h3>{role.value ?? 0}</h3>
                <p>{role.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
