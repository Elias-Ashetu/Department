
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { getAcademicYears } from "../../../services/admin/academicYearService.js";

import styles from "./AcademicYear.module.css";

function AcademicYear() {
  const navigate = useNavigate();
  const location = useLocation();

  // ============================================
  // STATES
  // ============================================

  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  // ============================================
  // FETCH ACADEMIC YEARS
  // ============================================

  const fetchAcademicYears = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAcademicYears({
        search,
        status,
      });

      setAcademicYears(data);
    } catch (error) {
      setError(error.message || "Failed to retrieve academic years.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchAcademicYears();
  }, [fetchAcademicYears]);

  // ============================================
  // FORMAT DATE
  // ============================================

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ============================================
  // FORMAT STATUS
  // ============================================

  const formatStatus = (yearStatus) => {
    const statusNames = {
      ACTIVE: "Active",
      UPCOMING: "Upcoming",
      COMPLETED: "Completed",
    };

    return statusNames[yearStatus] || yearStatus || "Unknown";
  };

  // ============================================
  // SUMMARY COUNTS
  // ============================================

  const totalYears = academicYears.length;

  const activeYears = academicYears.filter(
    (year) => year.status === "ACTIVE"
  ).length;

  const upcomingYears = academicYears.filter(
    (year) => year.status === "UPCOMING"
  ).length;

  const completedYears = academicYears.filter(
    (year) => year.status === "COMPLETED"
  ).length;

  // ============================================
  // STATUS CLASS
  // ============================================

  const getStatusClass = (yearStatus) => {
    switch (yearStatus) {
      case "ACTIVE":
        return styles.active;

      case "UPCOMING":
        return styles.upcoming;

      case "COMPLETED":
        return styles.completed;

      default:
        return styles.unknown;
    }
  };

  // ============================================
  // NAVIGATION
  // ============================================

  const handleCreateAcademicYear = () => {
    navigate("/admin/academic-years/create");
  };

  const handleViewDetails = (academicYearId) => {
    navigate(`/admin/academic-years/${academicYearId}`);
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.academicYearPage}>
      {/* PAGE HEADER */}

      <div className={styles.pageHeader}>
        <div>
          <h1>Academic Years</h1>
          <p>
            Manage academic years and monitor student records across academic
            periods.
          </p>
        </div>

        <button
          type="button"
          className={styles.createButton}
          onClick={handleCreateAcademicYear}
        >
          <span>+</span> Create Academic Year
        </button>
      </div>

      {/* SUCCESS MESSAGE */}

      {location.state?.successMessage && (
        <div className={styles.successMessage}>
          {location.state.successMessage}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.cardHeader}>
            <span>Total Academic Years</span>
          </div>
          <h2>{totalYears}</h2>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardHeader}>
            <span>Active Academic Years</span>
          </div>
          <h2>{activeYears}</h2>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardHeader}>
            <span>Upcoming Academic Years</span>
          </div>
          <h2>{upcomingYears}</h2>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.cardHeader}>
            <span>Completed Academic Years</span>
          </div>
          <h2>{completedYears}</h2>
        </div>
      </div>

      {/* ACADEMIC YEAR LIST */}

      <div className={styles.listSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Academic Year List</h2>
            <p>View and manage all academic years.</p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={fetchAcademicYears}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {/* SEARCH AND FILTER */}

        <div className={styles.filterSection}>
          <div className={styles.searchBox}>
            <input
              type="search"
              placeholder="Search academic year..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter academic years by status"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className={styles.errorMessage}>
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchAcademicYears}
              disabled={loading}
            >
              Try Again
            </button>
          </div>
        )}

        {/* TABLE */}

        <div className={styles.tableWrapper}>
          <table className={styles.academicYearTable}>
            <thead>
              <tr>
                <th>Academic Year</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Students</th>
                <th>Academic Year Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className={styles.tableMessage}>
                    Loading academic years...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className={styles.tableMessage}>
                    Unable to load academic years.
                  </td>
                </tr>
              ) : academicYears.length === 0 ? (
                <tr>
                  <td colSpan="6" className={styles.tableMessage}>
                    No academic years found.
                  </td>
                </tr>
              ) : (
                academicYears.map((year) => (
                  <tr key={year.id}>
                    <td className={styles.yearName}>
                      {year.name || "—"}
                    </td>

                    <td>{formatDate(year.startDate)}</td>

                    <td>{formatDate(year.endDate)}</td>

                    <td>{year.studentRecordCount ?? 0}</td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${getStatusClass(
                          year.status
                        )}`}
                      >
                        {formatStatus(year.status)}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => handleViewDetails(year.id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}

        <div className={styles.tableFooter}>
          <span>
            {loading
              ? "Loading..."
              : `Showing ${academicYears.length} academic years`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default AcademicYear;
