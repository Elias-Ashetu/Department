
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  GraduationCap,
  ClipboardList,
  Award,
  Megaphone,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

import { authClient } from "../../../../src/lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./StudentLayout.module.css";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Profile",
    path: "/student/profile",
    icon: UserRound,
  },
  {
    label: "Academic Performance",
    path: "/student/academic-performance",
    icon: GraduationCap,
  },
  {
    label: "Department Selection",
    path: "/student/department-selection",
    icon: ClipboardList,
  },
  {
    label: "Placement Result",
    path: "/student/placement-result",
    icon: Award,
  },
  {
    label: "Announcements",
    path: "/student/announcements",
    icon: Megaphone,
  },
  {
    label: "Settings",
    path: "/student/settings",
    icon: Settings,
  },
];

const StudentLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={styles.layout}>
      {sidebarOpen && (
        <div
          className={styles.overlay}
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.logoContainer}>
            <img src={Logo} alt="Wollega University" />

            <div className={styles.logoText}>
              <h2>Wollega University</h2>
              <span>Student Portal</span>
            </div>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className={styles.sidebarContent}>
          <p className={styles.sectionLabel}>STUDENT MENU</p>

          <nav className={styles.navigation}>
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.navLink} ${
                      isActive ? styles.activeLink : ""
                    }`
                  }
                >
                  <Icon size={19} />

                  <span>{item.label}</span>

                  <ChevronRight
                    size={15}
                    className={styles.navArrow}
                  />
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <button
            type="button"
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className={styles.sidebarVersion}>
            <span>Wollega University</span>
            <small>Student Portal</small>
          </div>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div className={styles.headerTitle}>
              <h1>Student Portal</h1>
              <p>Wollega University</p>
            </div>
          </div>

          <div className={styles.headerRight}>
            <div className={styles.profileInfo}>
              <div className={styles.profileAvatar}>S</div>

              <div className={styles.profileText}>
                <strong>Student</strong>
                <span>STUDENT</span>
              </div>
            </div>
          </div>
        </header>

        <main className={styles.mainContent}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
