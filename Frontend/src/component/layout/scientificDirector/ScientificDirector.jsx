
import { useState, useEffect } from "react";
import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  ClipboardList,
  Megaphone,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./ScientificDirector.module.css";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/scientific-director/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Announcements",
    path: "/scientific-director/announcements",
    icon: Megaphone,
  },
  {
    label: "Settings",
    path: "/scientific-director/settings",
    icon: Settings,
  },
];

const academicItems = [
  {
    label: "Departments",
    path: "/scientific-director/departments",
  },
  {
    label: "Department Heads",
    path: "/scientific-director/department-heads",
  },
  {
    label: "Students",
    path: "/scientific-director/students",
  },
];

const selectionItems = [
  {
    label: "Selection Periods",
    path: "/scientific-director/selection-periods",
  },
];

const scoringItems = [
  {
    label: "Configuration",
    path: "/scientific-director/scoring-configurations",
    end: true,
  },
  {
    label: "Create Configuration",
    path: "/scientific-director/scoring-configurations/create",
    end: true,
  },
  {
    label: "Configuration Summary",
    path: "/scientific-director/scoring-configurations/summary",
    end: true,
  },
];

const allocationItems = [
  {
    label: "Submission Management",
    path: "/scientific-director/allocation-submissions",
  },
  {
    label: "Review History",
    path: "/scientific-director/allocation-review-history",
  },
  {
    label: "Final Allocations",
    path: "/scientific-director/final-allocations",
  },
];

function ScientificDirectorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(false);
  const [selectionOpen, setSelectionOpen] = useState(false);
  const [scoringOpen, setScoringOpen] = useState(false);
  const [allocationOpen, setAllocationOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const isAcademicActive =
    location.pathname.startsWith(
      "/scientific-director/departments"
    ) ||
    location.pathname.startsWith(
      "/scientific-director/department-heads"
    ) ||
    location.pathname.startsWith(
      "/scientific-director/students"
    );

  const isSelectionActive = location.pathname.startsWith(
    "/scientific-director/selection-periods"
  );

  const isScoringActive = location.pathname.startsWith(
    "/scientific-director/scoring-configurations"
  );

  const isAllocationActive =
    location.pathname.startsWith(
      "/scientific-director/allocation-submissions"
    ) ||
    location.pathname.startsWith(
      "/scientific-director/allocation-review-history"
    ) ||
    location.pathname.startsWith(
      "/scientific-director/final-allocations"
    );

  useEffect(() => {
    if (isAcademicActive) setAcademicOpen(true);
    if (isSelectionActive) setSelectionOpen(true);
    if (isScoringActive) setScoringOpen(true);
    if (isAllocationActive) setAllocationOpen(true);
  }, [
    isAcademicActive,
    isSelectionActive,
    isScoringActive,
    isAllocationActive,
  ]);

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

  const renderNestedLinks = (items) =>
    items.map((item) => (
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
    ));

  return (
    <div className={styles.scientificDirectorLayout}>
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
        id="scientific-director-sidebar"
        className={`${styles.scientificDirectorSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
        aria-label="Scientific Director navigation"
      >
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
            <X size={22} />
          </button>
        </div>

        <nav className={styles.scientificDirectorNavigation}>
          {renderNavigationLink(navigationItems[0])}

          {/* Academic Management */}
          <div className={styles.navGroup}>
            <button
              type="button"
              className={`${styles.navParent} ${
                isAcademicActive ? styles.navParentActive : ""
              }`}
              onClick={() =>
                setAcademicOpen((previous) => !previous)
              }
              aria-expanded={academicOpen}
              aria-controls="academic-navigation"
            >
              <Building2 size={19} />

              <span className={styles.navParentLabel}>
                Academic
              </span>

              <ChevronDown
                size={17}
                className={`${styles.navChevron} ${
                  academicOpen ? styles.navChevronOpen : ""
                }`}
              />
            </button>

            <div
              id="academic-navigation"
              className={`${styles.nestedNavigation} ${
                academicOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!academicOpen}
              inert={!academicOpen}
            >
              {renderNestedLinks(academicItems)}
            </div>
          </div>

          {/* Selection Management */}
          <div className={styles.navGroup}>
            <button
              type="button"
              className={`${styles.navParent} ${
                isSelectionActive ? styles.navParentActive : ""
              }`}
              onClick={() =>
                setSelectionOpen((previous) => !previous)
              }
              aria-expanded={selectionOpen}
              aria-controls="selection-navigation"
            >
              <CalendarDays size={19} />

              <span className={styles.navParentLabel}>
                Selection
              </span>

              <ChevronDown
                size={17}
                className={`${styles.navChevron} ${
                  selectionOpen ? styles.navChevronOpen : ""
                }`}
              />
            </button>

            <div
              id="selection-navigation"
              className={`${styles.nestedNavigation} ${
                selectionOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!selectionOpen}
              inert={!selectionOpen}
            >
              {renderNestedLinks(selectionItems)}
            </div>
          </div>

          {/* Scoring Configuration */}
          <div className={styles.navGroup}>
            <button
              type="button"
              className={`${styles.navParent} ${
                isScoringActive ? styles.navParentActive : ""
              }`}
              onClick={() =>
                setScoringOpen((previous) => !previous)
              }
              aria-expanded={scoringOpen}
              aria-controls="scoring-navigation"
            >
              <SlidersHorizontal size={19} />

              <span className={styles.navParentLabel}>
                Scoring Config
              </span>

              <ChevronDown
                size={17}
                className={`${styles.navChevron} ${
                  scoringOpen ? styles.navChevronOpen : ""
                }`}
              />
            </button>

            <div
              id="scoring-navigation"
              className={`${styles.nestedNavigation} ${
                scoringOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!scoringOpen}
              inert={!scoringOpen}
            >
              {renderNestedLinks(scoringItems)}
            </div>
          </div>

          {/* Allocation Management */}
          <div className={styles.navGroup}>
            <button
              type="button"
              className={`${styles.navParent} ${
                isAllocationActive ? styles.navParentActive : ""
              }`}
              onClick={() =>
                setAllocationOpen((previous) => !previous)
              }
              aria-expanded={allocationOpen}
              aria-controls="allocation-navigation"
            >
              <ClipboardList size={19} />

              <span className={styles.navParentLabel}>
                Allocation
              </span>

              <ChevronDown
                size={17}
                className={`${styles.navChevron} ${
                  allocationOpen ? styles.navChevronOpen : ""
                }`}
              />
            </button>

            <div
              id="allocation-navigation"
              className={`${styles.nestedNavigation} ${
                allocationOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!allocationOpen}
              inert={!allocationOpen}
            >
              {renderNestedLinks(allocationItems)}
            </div>
          </div>

          {navigationItems.slice(1).map(renderNavigationLink)}
        </nav>

        <button
          type="button"
          className={styles.scientificDirectorLogout}
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className={styles.scientificDirectorMain}>
        <header className={styles.scientificDirectorHeader}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() =>
              setSidebarOpen((previous) => !previous)
            }
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={sidebarOpen}
            aria-controls="scientific-director-sidebar"
          >
            {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <div className={styles.headerTitle}>
            <h3>Scientific Director's Office</h3>
            <p>Wollega University</p>
          </div>

          <div className={styles.scientificDirectorProfile}>
            <div className={styles.scientificDirectorAvatar}>S</div>

            <div className={styles.profileInfo}>
              <strong>Scientific Director</strong>
              <span>SCIENTIFIC DIRECTOR</span>
            </div>
          </div>
        </header>

        <section className={styles.scientificDirectorContent}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default ScientificDirectorLayout;
