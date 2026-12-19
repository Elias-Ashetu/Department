
import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";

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
  ChevronDown,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./StudentLayout.module.css";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/student/dashboard",
    icon: LayoutDashboard,
    end: true,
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

const preferenceItems = [
  {
    label: "Submit Preferences",
    path: "/student/my-preferences",
    end: true,
  },
  {
    label: "My Submitted Preferences",
    path: "/student/my-preferences/submitted",
  },
  {
    label: "Preference History",
    path: "/student/my-preferences/history",
  },
  {
    label: "Late Preference Request",
    path: "/student/my-preferences/late-request",
  },
];

const StudentLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const isPreferencesActive = location.pathname.startsWith(
    "/student/my-preferences"
  );

  useEffect(() => {
    if (isPreferencesActive) {
      setPreferencesOpen(true);
    }
  }, [isPreferencesActive]);

  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    try {
      const result = await authClient.signOut();

      if (result.error) {
        console.error("Logout failed:", result.error);
        return;
      }

      closeSidebar();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const renderNavigationLink = (item) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.end}
        onClick={closeSidebar}
        className={({ isActive }) =>
          `${styles.navLink} ${isActive ? styles.active : ""}`
        }
      >
        <Icon size={19} />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  return (
    <div className={styles.studentLayout}>
      {sidebarOpen && (
        <button
          type="button"
          className={styles.sidebarOverlay}
          onClick={closeSidebar}
          aria-label="Close navigation menu"
          tabIndex={-1}
        />
      )}

      <aside
        id="student-sidebar"
        className={`${styles.studentSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
        aria-label="Student navigation"
      >
        <div className={styles.studentBrand}>
          <img
            src={Logo}
            alt="Wollega University Logo"
            className={styles.studentLogo}
          />

          <div className={styles.brandInfo}>
            <h2>Wollega University</h2>
            <span>Student Portal</span>
          </div>

          <button
            type="button"
            className={styles.sidebarClose}
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className={styles.studentNavigation}>
          {renderNavigationLink(navigationItems[0])}

          <div className={styles.navGroup}>
            <button
              type="button"
              className={`${styles.navParent} ${
                isPreferencesActive ? styles.navParentActive : ""
              }`}
              onClick={() =>
                setPreferencesOpen((previous) => !previous)
              }
              aria-expanded={preferencesOpen}
              aria-controls="student-preferences-navigation"
            >
              <ClipboardList size={19} />

              <span className={styles.navParentLabel}>
                My Preferences
              </span>

              <ChevronDown
                size={17}
                className={`${styles.navChevron} ${
                  preferencesOpen ? styles.navChevronOpen : ""
                }`}
              />
            </button>

            <div
              id="student-preferences-navigation"
              className={`${styles.nestedNavigation} ${
                preferencesOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!preferencesOpen}
              inert={!preferencesOpen}
            >
              {preferenceItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.nestedNavLink} ${
                      isActive ? styles.nestedActive : ""
                    }`
                  }
                >
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>

          {navigationItems.slice(1).map(renderNavigationLink)}
        </nav>

        <button
          type="button"
          className={styles.studentLogout}
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className={styles.studentMain}>
        <header className={styles.studentHeader}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen((previous) => !previous)}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={sidebarOpen}
            aria-controls="student-sidebar"
          >
            {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <div className={styles.headerTitle}>
            <h3>Student Portal</h3>
            <p>Wollega University</p>
          </div>

          <div className={styles.studentProfile}>
            <div className={styles.studentAvatar}>S</div>

            <div className={styles.studentProfileInfo}>
              <strong>Student</strong>
              <span>STUDENT</span>
            </div>
          </div>
        </header>

        <section className={styles.studentContent}>
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default StudentLayout;
