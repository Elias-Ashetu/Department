
import { useState } from "react";
import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Settings,
  Users,
  Megaphone,
  SlidersHorizontal,
  ChevronDown,
  List,
  PlusCircle,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./DepartmentHeads.module.css";

function DepartmentHeadLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const isConfigurationRoute = location.pathname.startsWith(
    "/department-head/department-configurations"
  );

  const isCreateRoute =
    location.pathname ===
    "/department-head/department-configurations/create";

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Configuration submenu stays closed initially.
  // The user opens or closes it by clicking Configuration.
  const [configurationOpen, setConfigurationOpen] = useState(false);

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

  const toggleConfiguration = () => {
    setConfigurationOpen((previous) => !previous);
  };

  const navigationItems = [
    {
      path: "/department-head/dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      end: true,
    },
    {
      path: "/department-head/students",
      icon: Users,
      label: "Students",
    },
    {
      path: "/department-head/announcements",
      icon: Megaphone,
      label: "Announcements",
    },
    {
      path: "/department-head/settings",
      icon: SlidersHorizontal,
      label: "Settings",
    },
  ];

  return (
    <div className={styles.departmentHeadLayout}>
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className={styles.sidebarOverlay}
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        id="department-head-sidebar"
        className={`${styles.departmentHeadSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        {/* BRANDING */}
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

        {/* NAVIGATION */}
        <nav className={styles.departmentHeadNavigation}>
          {/* DASHBOARD */}
          {navigationItems.slice(0, 1).map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.navLink} ${
                    isActive ? styles.active : ""
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* DEPARTMENT CONFIGURATION */}
          <div className={styles.navGroup}>
            <button
              type="button"
              className={`${styles.navParent} ${
                isConfigurationRoute
                  ? styles.navParentActive
                  : ""
              }`}
              onClick={toggleConfiguration}
              aria-expanded={configurationOpen}
              aria-controls="department-configuration-submenu"
            >
              <Settings size={19} />

              <span className={styles.navParentLabel}>
                Configuration
              </span>

              <ChevronDown
                size={17}
                className={`${styles.navChevron} ${
                  configurationOpen
                    ? styles.navChevronOpen
                    : ""
                }`}
              />
            </button>

            {/* NESTED NAVIGATION */}
            <div
              id="department-configuration-submenu"
              className={`${styles.nestedNavigation} ${
                configurationOpen
                  ? styles.nestedNavigationOpen
                  : ""
              }`}
            >
              {/* ALL CONFIGURATIONS */}
              <NavLink
                to="/department-head/department-configurations"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.nestedNavLink} ${
                    isActive && !isCreateRoute
                      ? styles.nestedActive
                      : ""
                  }`
                }
              >
                <List size={16} />
                <span>All Configurations</span>
              </NavLink>

              {/* CREATE CONFIGURATION */}
              <NavLink
                to="/department-head/department-configurations/create"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.nestedNavLink} ${
                    isActive ? styles.nestedActive : ""
                  }`
                }
              >
                <PlusCircle size={16} />
                <span>Create Configuration</span>
              </NavLink>
            </div>
          </div>

          {/* REMAINING NAVIGATION */}
          {navigationItems.slice(1).map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.navLink} ${
                    isActive ? styles.active : ""
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <button
          type="button"
          className={styles.departmentHeadLogout}
          onClick={handleLogout}
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className={styles.departmentHeadMain}>
        {/* HEADER */}
        <header className={styles.departmentHeadHeader}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() =>
              setSidebarOpen((previous) => !previous)
            }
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

          {/* PROFILE */}
          <div className={styles.departmentHeadProfile}>
            <div className={styles.departmentHeadAvatar}>H</div>

            <div>
              <strong>Department Head</strong>
              <span>DEPARTMENT HEAD</span>
            </div>
          </div>
        </header>

        {/* CHILD PAGE */}
        <section className={styles.departmentHeadContent}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default DepartmentHeadLayout;
