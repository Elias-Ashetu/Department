
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./ScientificDirector.module.css";

function ScientificDirectorLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const navigationItems = [
    {
      path: "/scientific-director/dashboard",
      icon: "▦",
      label: "Dashboard",
    },
    {
      path: "/scientific-director/selection-periods",
      icon: "◷",
      label: "Selection Periods",
    },
    {
      path: "/scientific-director/departments",
      icon: "♙",
      label: "Departments",
    },
    {
      path: "/scientific-director/department-heads",
      icon: "▤",
      label: "Department Heads",
    },
    {
      path: "/scientific-director/students",
      icon: "♟",
      label: "Students",
    },
    {
      path: "/scientific-director/announcements",
      icon: "▣",
      label: "Announcements",
    },
    {
      path: "/scientific-director/settings",
      icon: "⚙",
      label: "Settings",
    },
  ];

  return (
    <div className={styles.scientificDirectorLayout}>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className={styles.sidebarOverlay}
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Scientific Director Sidebar */}
      <aside
        id="scientific-director-sidebar"
        className={`${styles.scientificDirectorSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        {/* Branding */}
        <div className={styles.scientificDirectorBrand}>
          <img
            src={Logo}
            alt="Wollega University Logo"
            className={styles.scientificDirectorLogo}
          />

          <div className={styles.brandInfo}>
            <h2>WIT</h2>
            <span>Scientific Director's Office</span>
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

        {/* Navigation */}
        <nav className={styles.scientificDirectorNavigation}>
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/scientific-director/dashboard"}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `${styles.navLink} ${
                  isActive ? styles.active : ""
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <button
          type="button"
          className={styles.scientificDirectorLogout}
          onClick={handleLogout}
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className={styles.scientificDirectorMain}>
        {/* Header */}
        <header className={styles.scientificDirectorHeader}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
            aria-controls="scientific-director-sidebar"
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div className={styles.headerTitle}>
            <h3>Scientific Director's Office</h3>
            <p>Wollega University</p>
          </div>

          {/* Profile */}
          <div className={styles.scientificDirectorProfile}>
            <div className={styles.scientificDirectorAvatar}>S</div>

            <div>
              <strong>Scientific Director</strong>
              <span>SCIENTIFIC DIRECTOR</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <section className={styles.scientificDirectorContent}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default ScientificDirectorLayout;
