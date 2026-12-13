
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./DepartmentHeads.module.css";

function DepartmentHeadLayout() {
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
      path: "/department-head/dashboard",
      icon: "▦",
      label: "Dashboard",
    },
    {
      path: "/department-head/students",
      icon: "♟",
      label: "Students",
    },
    {
      path: "/department-head/announcements",
      icon: "▣",
      label: "Announcements",
    },
    {
      path: "/department-head/settings",
      icon: "⚙",
      label: "Settings",
    },
  ];

  return (
    <div className={styles.departmentHeadLayout}>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className={styles.sidebarOverlay}
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Department Head Sidebar */}
      <aside
        id="department-head-sidebar"
        className={`${styles.departmentHeadSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        {/* Branding */}
        <div className={styles.departmentHeadBrand}>
          <img
            src={Logo}
            alt="Wollega University Logo"
            className={styles.departmentHeadLogo}
          />

          <div className={styles.brandInfo}>
            <h2>WIT</h2>
            <span>Department Office</span>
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
        <nav className={styles.departmentHeadNavigation}>
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/department-head/dashboard"}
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
          className={styles.departmentHeadLogout}
          onClick={handleLogout}
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className={styles.departmentHeadMain}>

        {/* Header */}
        <header className={styles.departmentHeadHeader}>

          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
            aria-controls="department-head-sidebar"
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div className={styles.headerTitle}>
            <h3>Department Head Office</h3>
            <p>Wollega University</p>
          </div>

          {/* Profile */}
          <div className={styles.departmentHeadProfile}>
            <div className={styles.departmentHeadAvatar}>H</div>

            <div>
              <strong>Department Head</strong>
              <span>DEPARTMENT HEAD</span>
            </div>
          </div>

        </header>

        {/* Page Content */}
        <section className={styles.departmentHeadContent}>
          <Outlet />
        </section>

      </main>
    </div>
  );
}

export default DepartmentHeadLayout;
