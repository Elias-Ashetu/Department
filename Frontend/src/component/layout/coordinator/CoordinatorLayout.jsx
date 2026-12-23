
import { useEffect, useState } from "react";
import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardList,
  Megaphone,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ListChecks,
  Workflow,
  Building2,
  AlertTriangle,
  FileCheck2,
  History,
  BarChart3,
} from "lucide-react";

import { authClient } from "../../../lib/auth-client";
import Logo from "../../../assets/images/Logo.jpeg";

import styles from "./CoordinatorLayout.module.css";

const studentItems = [
  {
    label: "Student Records",
    path: "/coordinator/students",
    end: true,
  },
  {
    label: "Register Student",
    path: "/coordinator/students/register",
    end: true,
  },
  {
    label: "Bulk Registration",
    path: "/coordinator/students/bulk-register",
    end: true,
  },
];

const academicItems = [
  {
    label: "Semester GPA Import",
    path: "/coordinator/academic-records/import-gpa",
    end: true,
  },
];

const allocationItems = [
  {
    label: "Allocation Runs",
    path: "/coordinator/allocation-runs",
    end: true,
  },
  {
    label: "Allocation Submissions",
    path: "/coordinator/allocation-submissions",
    end: true,
  },
];

const allocationWorkflowItems = [
  {
    label: "Workflow Overview",
    path: "/coordinator/allocation-workflow",
    end: true,
    icon: Workflow,
  },
  {
    label: "Department Config",
    path: "/coordinator/allocation-workflow/department-configurations",
    end: true,
    icon: Building2,
  },
  {
    label: "Failed Allocation Runs",
    path: "/coordinator/allocation-workflow/failed-runs",
    end: true,
    icon: AlertTriangle,
  },
  {
    label: "Submission Overview",
    path: "/coordinator/allocation-workflow/submissions",
    end: true,
    icon: FileCheck2,
  },
  {
    label: "Publication History",
    path: "/coordinator/allocation-workflow/publication-history",
    end: true,
    icon: History,
  },
  {
    label: "Allocation Statistics",
    path: "/coordinator/allocation-statistics",
    end: true,
    icon: BarChart3,
  },
];

function CoordinatorLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studentsOpen, setStudentsOpen] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(false);
  const [allocationOpen, setAllocationOpen] = useState(false);
  const [workflowOpen, setWorkflowOpen] = useState(false);

  const { data: sessionData, isPending } = authClient.useSession();

  const user = sessionData?.user;

  const isStudentsActive = location.pathname.startsWith(
    "/coordinator/students"
  );

  const isAcademicActive = location.pathname.startsWith(
    "/coordinator/academic-records"
  );

  const isAllocationActive =
    location.pathname.startsWith("/coordinator/allocation-runs") ||
    location.pathname.startsWith("/coordinator/allocation-submissions");

  const isWorkflowActive =
    location.pathname.startsWith("/coordinator/allocation-workflow") ||
    location.pathname.startsWith("/coordinator/allocation-statistics");

  useEffect(() => {
    if (!isPending && !sessionData) {
      navigate("/login", { replace: true });
    }
  }, [isPending, sessionData, navigate]);

  useEffect(() => {
    if (isStudentsActive) {
      setStudentsOpen(true);
    }

    if (isAcademicActive) {
      setAcademicOpen(true);
    }

    if (isAllocationActive) {
      setAllocationOpen(true);
    }

    if (isWorkflowActive) {
      setWorkflowOpen(true);
    }
  }, [
    isStudentsActive,
    isAcademicActive,
    isAllocationActive,
    isWorkflowActive,
  ]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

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

  const renderSubmenuLinks = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.end}
          onClick={closeSidebar}
          className={({ isActive }) =>
            `${styles.subNavLink} ${
              isActive ? styles.subNavActive : ""
            }`
          }
        >
          {Icon && <Icon size={17} />}
          <span>{item.label}</span>
        </NavLink>
      );
    });

  if (isPending || !user) {
    return null;
  }

  const name = user.name || user.email || "Coordinator";

  return (
    <div className={styles.coordinatorLayout}>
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
        id="coordinator-sidebar"
        className={`${styles.coordinatorSidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
        aria-label="Coordinator navigation"
      >
        <div className={styles.coordinatorBrand}>
          <img
            src={Logo}
            alt="Wollega University Logo"
            className={styles.coordinatorLogo}
          />

          <div className={styles.brandInfo}>
            <h2>Wollega University</h2>
            <span>Coordinator Portal</span>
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

        <nav className={styles.coordinatorNavigation}>
          {/* Dashboard */}
          <NavLink
            to="/coordinator/dashboard"
            end
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ""}`
            }
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          {/* Student Management */}
          <div className={styles.navGroup}>
            <div
              className={`${styles.navGroupHeader} ${
                isStudentsActive ? styles.navGroupHeaderActive : ""
              }`}
            >
              <NavLink
                to="/coordinator/students"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.navParentLink} ${
                    isActive ? styles.navParentLinkActive : ""
                  }`
                }
              >
                <Users size={19} />
                <span>Student</span>
              </NavLink>

              <button
                type="button"
                className={styles.submenuToggle}
                onClick={() => setStudentsOpen((previous) => !previous)}
                aria-expanded={studentsOpen}
                aria-controls="coordinator-students-submenu"
                aria-label={
                  studentsOpen
                    ? "Collapse Student Management"
                    : "Expand Student Management"
                }
              >
                <ChevronDown
                  size={17}
                  className={`${styles.navChevron} ${
                    studentsOpen ? styles.navChevronOpen : ""
                  }`}
                />
              </button>
            </div>

            <div
              id="coordinator-students-submenu"
              className={`${styles.nestedNavigation} ${
                studentsOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!studentsOpen}
              inert={!studentsOpen}
            >
              {renderSubmenuLinks(studentItems)}
            </div>
          </div>

          {/* Student Preferences */}
          <NavLink
            to="/coordinator/student-preferences"
            end
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ""}`
            }
          >
            <ListChecks size={19} />
            <span>Student Preferences</span>
          </NavLink>

          {/* Academic Records */}
          <div className={styles.navGroup}>
            <div
              className={`${styles.navGroupHeader} ${
                isAcademicActive ? styles.navGroupHeaderActive : ""
              }`}
            >
              <NavLink
                to="/coordinator/academic-records"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.navParentLink} ${
                    isActive ? styles.navParentLinkActive : ""
                  }`
                }
              >
                <GraduationCap size={19} />
                <span>Academic Records</span>
              </NavLink>

              <button
                type="button"
                className={styles.submenuToggle}
                onClick={() => setAcademicOpen((previous) => !previous)}
                aria-expanded={academicOpen}
                aria-controls="coordinator-academic-submenu"
                aria-label={
                  academicOpen
                    ? "Collapse Academic Records"
                    : "Expand Academic Records"
                }
              >
                <ChevronDown
                  size={17}
                  className={`${styles.navChevron} ${
                    academicOpen ? styles.navChevronOpen : ""
                  }`}
                />
              </button>
            </div>

            <div
              id="coordinator-academic-submenu"
              className={`${styles.nestedNavigation} ${
                academicOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!academicOpen}
              inert={!academicOpen}
            >
              {renderSubmenuLinks(academicItems)}
            </div>
          </div>

          {/* Allocation Management */}
          <div className={styles.navGroup}>
            <div
              className={`${styles.navGroupHeader} ${
                isAllocationActive ? styles.navGroupHeaderActive : ""
              }`}
            >
              <NavLink
                to="/coordinator/allocation-runs"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.navParentLink} ${
                    isActive ? styles.navParentLinkActive : ""
                  }`
                }
              >
                <ClipboardList size={19} />
                <span>Allocation</span>
              </NavLink>

              <button
                type="button"
                className={styles.submenuToggle}
                onClick={() => setAllocationOpen((previous) => !previous)}
                aria-expanded={allocationOpen}
                aria-controls="coordinator-allocation-submenu"
                aria-label={
                  allocationOpen
                    ? "Collapse Allocation Management"
                    : "Expand Allocation Management"
                }
              >
                <ChevronDown
                  size={17}
                  className={`${styles.navChevron} ${
                    allocationOpen ? styles.navChevronOpen : ""
                  }`}
                />
              </button>
            </div>

            <div
              id="coordinator-allocation-submenu"
              className={`${styles.nestedNavigation} ${
                allocationOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!allocationOpen}
              inert={!allocationOpen}
            >
              {renderSubmenuLinks(allocationItems)}
            </div>
          </div>

          {/* Allocation Workflow */}
          <div className={styles.navGroup}>
            <div
              className={`${styles.navGroupHeader} ${
                isWorkflowActive ? styles.navGroupHeaderActive : ""
              }`}
            >
              <NavLink
                to="/coordinator/allocation-workflow"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `${styles.navParentLink} ${
                    isActive ? styles.navParentLinkActive : ""
                  }`
                }
              >
                <Workflow size={19} />
                <span>Allocation Workflow</span>
              </NavLink>

              <button
                type="button"
                className={styles.submenuToggle}
                onClick={() => setWorkflowOpen((previous) => !previous)}
                aria-expanded={workflowOpen}
                aria-controls="coordinator-workflow-submenu"
                aria-label={
                  workflowOpen
                    ? "Collapse Allocation Workflow"
                    : "Expand Allocation Workflow"
                }
              >
                <ChevronDown
                  size={17}
                  className={`${styles.navChevron} ${
                    workflowOpen ? styles.navChevronOpen : ""
                  }`}
                />
              </button>
            </div>

            <div
              id="coordinator-workflow-submenu"
              className={`${styles.nestedNavigation} ${
                workflowOpen ? styles.nestedNavigationOpen : ""
              }`}
              aria-hidden={!workflowOpen}
              inert={!workflowOpen}
            >
              {renderSubmenuLinks(allocationWorkflowItems)}
            </div>
          </div>

          {/* Announcements */}
          <NavLink
            to="/coordinator/announcements"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ""}`
            }
          >
            <Megaphone size={19} />
            <span>Announcements</span>
          </NavLink>

          {/* Settings */}
          <NavLink
            to="/coordinator/settings"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ""}`
            }
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <button
          type="button"
          className={styles.coordinatorLogout}
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className={styles.coordinatorMain}>
        <header className={styles.coordinatorHeader}>
          <button
            type="button"
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen((previous) => !previous)}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={sidebarOpen}
            aria-controls="coordinator-sidebar"
          >
            {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <div className={styles.headerTitle}>
            <h3>Coordinator Portal</h3>
            <p>Wollega University</p>
          </div>

          <div className={styles.coordinatorProfile}>
            <div className={styles.coordinatorAvatar}>
              {name.charAt(0).toUpperCase()}
            </div>

            <div className={styles.profileInfo}>
              <strong>{name}</strong>
              <span>COORDINATOR</span>
            </div>
          </div>
        </header>

        <section className={styles.coordinatorContent}>
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default CoordinatorLayout;
