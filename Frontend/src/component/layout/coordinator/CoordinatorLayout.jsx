import { useEffect, useState } from "react";
import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";
import styles from "./CoordinatorLayout.module.css";

function CoordinatorLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Both submenus are collapsed by default.
  const [studentsOpen, setStudentsOpen] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(false);

  const { data: sessionData, isPending } = authClient.useSession();

  // Redirect unauthenticated users.
  useEffect(() => {
    if (!isPending && !sessionData) {
      navigate("/login", { replace: true });
    }
  }, [isPending, sessionData, navigate]);

  const user = sessionData?.user;

  if (isPending || !user) {
    return null;
  }

  const name = user.name || user.email || "Coordinator";

  // =========================
  // Logout
  // =========================

  const handleLogout = async () => {
    try {
      const result = await authClient.signOut();

      if (result.error) {
        console.error("Logout failed:", result.error);
        return;
      }

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // =========================
  // Sidebar Controls
  // =========================

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  // Close mobile sidebar when navigating.
  const handleStudentsNavigation = () => {
    closeSidebar();
  };

  const handleAcademicNavigation = () => {
    closeSidebar();
  };

  // =========================
  // Active Parent Routes
  // =========================

  const isStudentsActive = location.pathname.startsWith(
    "/coordinator/students"
  );

  const isAcademicActive = location.pathname.startsWith(
    "/coordinator/academic-records"
  );

  return (
    <div className={styles.deanLayout}>
      {/* =========================
          Mobile Overlay
      ========================= */}

      {sidebarOpen && (
        <div
          className={styles.sidebarOverlay}
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* =========================
          Coordinator Sidebar
      ========================= */}

      <aside
        id="coordinator-sidebar"
        className={`${styles.deanSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        {/* University Branding */}

        <div className={styles.deanBrand}>
          <img
            src={Logo}
            alt="Wollega University Logo"
            className={styles.deanLogo}
          />

          <div className={styles.brandText}>
            <h2>WIT</h2>
            <span>Coordinator's Office</span>
          </div>

          <button
            type="button"
            className={styles.sidebarClose}
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* =========================
            Navigation
        ========================= */}

        <nav className={styles.deanNavigation}>

          {/* Dashboard */}

          <NavLink
            to="/coordinator/dashboard"
            end
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            <span>▦</span>
            Dashboard
          </NavLink>

          {/* =========================
              Students Menu
          ========================= */}

          <div
            className={`${styles.navGroup} ${
              isStudentsActive ? styles.navGroupActive : ""
            }`}
          >
            <div className={styles.navGroupHeader}>

              {/* Students Parent Link */}

              <NavLink
                to="/coordinator/students"
                end
                onClick={handleStudentsNavigation}
                className={({ isActive }) =>
                  `${styles.navGroupLink} ${
                    isActive ? styles.navGroupLinkActive : ""
                  }`
                }
              >
                <span>♟</span>
                Students
              </NavLink>

              {/* Expand / Collapse Button */}

              <button
                type="button"
                className={styles.submenuToggle}
                onClick={() =>
                  setStudentsOpen((prev) => !prev)
                }
                aria-expanded={studentsOpen}
                aria-controls="students-submenu"
                aria-label={
                  studentsOpen
                    ? "Collapse Students submenu"
                    : "Expand Students submenu"
                }
              >
                {studentsOpen ? "▾" : "▸"}
              </button>
            </div>

            {/* Students Submenu */}

            {studentsOpen && (
              <div
                className={styles.submenu}
                id="students-submenu"
              >
                {/* Student Records */}

                <NavLink
                  to="/coordinator/students"
                  end
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.subNavLink} ${
                      isActive ? styles.subNavActive : ""
                    }`
                  }
                >
                  Student Records
                </NavLink>

                {/* Individual Registration */}

                <NavLink
                  to="/coordinator/students/register"
                  end
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.subNavLink} ${
                      isActive ? styles.subNavActive : ""
                    }`
                  }
                >
                  Register Student
                </NavLink>

                {/* Bulk Registration */}

                <NavLink
                  to="/coordinator/students/bulk-register"
                  end
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.subNavLink} ${
                      isActive ? styles.subNavActive : ""
                    }`
                  }
                >
                  Bulk Registration
                </NavLink>
              </div>
            )}
          </div>

          {/* =========================
              Academic Records Menu
          ========================= */}

          <div
            className={`${styles.navGroup} ${
              isAcademicActive ? styles.navGroupActive : ""
            }`}
          >
            <div className={styles.navGroupHeader}>

              {/* Academic Records Parent Link */}

              <NavLink
                to="/coordinator/academic-records"
                end
                onClick={handleAcademicNavigation}
                className={({ isActive }) =>
                  `${styles.navGroupLink} ${
                    isActive ? styles.navGroupLinkActive : ""
                  }`
                }
              >
                <span>▤</span>
                Academic Records
              </NavLink>

              {/* Expand / Collapse Button */}

              <button
                type="button"
                className={styles.submenuToggle}
                onClick={() =>
                  setAcademicOpen((prev) => !prev)
                }
                aria-expanded={academicOpen}
                aria-controls="academic-submenu"
                aria-label={
                  academicOpen
                    ? "Collapse Academic Records submenu"
                    : "Expand Academic Records submenu"
                }
              >
                {academicOpen ? "▾" : "▸"}
              </button>
            </div>

            {/* Academic Records Submenu */}

            {academicOpen && (
              <div
                className={styles.submenu}
                id="academic-submenu"
              >
                <NavLink
                  to="/coordinator/academic-records/import-gpa"
                  end
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.subNavLink} ${
                      isActive ? styles.subNavActive : ""
                    }`
                  }
                >
                  Semester GPA Import
                </NavLink>
              </div>
            )}
          </div>

          {/* =========================
              Announcements
          ========================= */}

          <NavLink
            to="/coordinator/announcements"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            <span>▣</span>
            Announcements
          </NavLink>

          {/* =========================
              Settings
          ========================= */}

          <NavLink
            to="/coordinator/settings"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${
                isActive ? styles.active : ""
              }`
            }
          >
            <span>⚙</span>
            Settings
          </NavLink>
        </nav>

        {/* =========================
            Logout
        ========================= */}

        <button
          type="button"
          className={styles.deanLogout}
          onClick={handleLogout}
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* =========================
          Main Content
      ========================= */}

      <main className={styles.deanMain}>

        {/* Header */}

        <header className={styles.deanHeader}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
            aria-controls="coordinator-sidebar"
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div className={styles.headerTitle}>
            <h3>Coordinator's Office</h3>
            <p>Wollega University</p>
          </div>

          {/* Coordinator Profile */}

          <div className={styles.deanProfile}>
            <div className={styles.deanAvatar}>
              {name[0].toUpperCase()}
            </div>

            <div>
              <strong>{name}</strong>
            </div>
          </div>
        </header>

        {/* Page Content */}

        <section className={styles.deanContent}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default CoordinatorLayout;