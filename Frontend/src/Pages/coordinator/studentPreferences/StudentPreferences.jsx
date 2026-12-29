
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ClipboardList,
  Clock,
  UserRound,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import {
  getAllStudentPreferences,
} from "../../../services/coordinator/studentPreferenceService";

import {
  getSelectionPeriods,
} from "../../../services/coordinator/allocationRunService";

import {
  getDepartments,
} from "../../../services/admin/departmentService";

import styles from "./StudentPreferences.module.css";

const PAGE_SIZE = 10;

const getStudentName = (preference) => {
  const student = preference?.student;
  const user = student?.user ?? student?.account ?? {};

  const fullName =
    user?.name ??
    student?.name ??
    preference?.studentName ??
    [
      student?.firstName ?? user?.firstName,
      student?.lastName ?? user?.lastName,
    ].filter(Boolean).join(" ");

  return fullName || "Student information unavailable";
};

const getStudentIdentifier = (preference) =>
  preference?.student?.universityStudentId ??
  preference?.student?.studentNumber ??
  preference?.universityStudentId ??
  "—";

const getDepartmentCode = (preference) =>
  preference?.department?.code ??
  preference?.departmentCode ??
  "—";

const getDepartmentName = (preference) =>
  preference?.department?.name ??
  preference?.department?.departmentName ??
  preference?.departmentName ??
  "Department information unavailable";

const getSelectionPeriodName = (preference) =>
  preference?.selectionPeriod?.name ??
  preference?.selectionPeriod?.title ??
  preference?.selectionPeriodName ??
  "—";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
};

const formatStatus = (value) => {
  if (!value) return "Unknown";

  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getStatusClass = (status) => {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
    case "APPROVED":
      return styles.statusSuccess;
    case "OPEN":
      return styles.statusOpen;
    case "CLOSED":
      return styles.statusClosed;
    case "CANCELLED":
    case "REJECTED":
      return styles.statusDanger;
    default:
      return styles.statusNeutral;
  }
};

const normalizePreferences = (result) => {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  if (Array.isArray(result)) return result;

  return [];
};

const normalizePagination = (result, page) => {
  const pagination =
    result?.pagination ??
    result?.data?.pagination ??
    {};

  return {
    page: Number(pagination.page) || page,
    limit: Number(pagination.limit) || PAGE_SIZE,
    total: Number(pagination.total) || 0,
    totalPages: Number(pagination.totalPages) || 1,
  };
};

const StudentPreferences = () => {
  const [preferences, setPreferences] = useState([]);
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [filters, setFilters] = useState({
    selectionPeriodId: "",
    studentUniversityId: "",
    departmentId: "",
  });

  const [appliedFilters, setAppliedFilters] = useState({
    selectionPeriodId: "",
    studentUniversityId: "",
    departmentId: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [periodsLoading, setPeriodsLoading] = useState(true);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSelectionPeriods = useCallback(async () => {
    setPeriodsLoading(true);

    try {
      const result = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      const periods = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.data?.data)
            ? result.data.data
            : [];

      setSelectionPeriods(periods);
    } catch (err) {
      console.error("Failed to load selection periods:", err);
      setSelectionPeriods([]);
    } finally {
      setPeriodsLoading(false);
    }
  }, []);

  const fetchAllDepartments = useCallback(async () => {
    setDepartmentsLoading(true);

    try {
      const result = await getDepartments();

      setDepartments(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Failed to load departments:", err);
      setDepartments([]);
      setError("Unable to load departments. Please refresh the page.");
    } finally {
      setDepartmentsLoading(false);
    }
  }, []);

  const fetchPreferences = useCallback(
    async (page = 1, currentFilters = appliedFilters) => {
      setLoading(true);
      setError("");

      try {
        const result = await getAllStudentPreferences({
          ...currentFilters,
          page,
          limit: PAGE_SIZE,
        });

        setPreferences(normalizePreferences(result));
        setPagination(normalizePagination(result, page));
      } catch (err) {
        console.error("Failed to load student preferences:", err);

        setPreferences([]);

        setPagination({
          page,
          limit: PAGE_SIZE,
          total: 0,
          totalPages: 1,
        });

        setError(
          err.message || "Failed to load student preferences."
        );
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters]
  );

  useEffect(() => {
    fetchSelectionPeriods();
    fetchAllDepartments();
  }, [fetchSelectionPeriods, fetchAllDepartments]);

  useEffect(() => {
    fetchPreferences(1, appliedFilters);
  }, [fetchPreferences, appliedFilters]);

  // Selection period applies automatically.
  const handleSelectionPeriodChange = (event) => {
    const value = event.target.value;

    setFilters((previous) => ({
      ...previous,
      selectionPeriodId: value,
    }));

    setAppliedFilters((previous) => ({
      ...previous,
      selectionPeriodId: value,
    }));

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  // Department dropdown applies automatically using department ID.
  const handleDepartmentChange = (event) => {
    const value = event.target.value;

    setFilters((previous) => ({
      ...previous,
      departmentId: value,
    }));

    setAppliedFilters((previous) => ({
      ...previous,
      departmentId: value,
    }));

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handleStudentIdChange = (event) => {
    const { value } = event.target;

    setFilters((previous) => ({
      ...previous,
      studentUniversityId: value,
    }));
  };

  // Student ID filter applies through Search.
  const handleSearch = (event) => {
    event.preventDefault();

    setAppliedFilters((previous) => ({
      ...previous,
      studentUniversityId: filters.studentUniversityId.trim(),
    }));

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handleReset = () => {
    const emptyFilters = {
      selectionPeriodId: "",
      studentUniversityId: "",
      departmentId: "",
    };

    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handlePageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === pagination.page
    ) {
      return;
    }

    fetchPreferences(nextPage, appliedFilters);
  };

  const handleRefresh = () => {
    fetchPreferences(pagination.page, appliedFilters);
    fetchSelectionPeriods();
    fetchAllDepartments();
  };

  const startRecord =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const endRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <div className={styles.breadcrumb}>
            Coordinator <span>/</span> Student Preferences
          </div>

          <h1>Student Preferences</h1>

          <p>
            View and monitor department preferences submitted by students.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? styles.spinning : ""}
          />
          Refresh
        </button>
      </header>

      <section className={styles.summary}>
        <div className={styles.summaryIcon}>
          <ClipboardList size={22} />
        </div>

        <div>
          <span>Total preference records</span>
          <strong>
            {loading ? "—" : pagination.total.toLocaleString()}
          </strong>
          <small>
            Across all selection periods matching your filters
          </small>
        </div>
      </section>

      <section className={styles.filterSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Filter preferences</h2>
            <p>
              Select a period or department to filter automatically,
              or search by university student ID.
            </p>
          </div>
        </div>

        <form className={styles.filterForm} onSubmit={handleSearch}>
          <div className={styles.filterField}>
            <label htmlFor="selectionPeriodId">
              <CalendarDays size={15} />
              Selection period
            </label>

            <select
              id="selectionPeriodId"
              name="selectionPeriodId"
              value={filters.selectionPeriodId}
              onChange={handleSelectionPeriodChange}
              disabled={periodsLoading}
            >
              <option value="">All selection periods</option>

              {selectionPeriods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.name ?? period.title ?? period.id}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="departmentId">
              <Building2 size={15} />
              Department
            </label>

            <select
              id="departmentId"
              name="departmentId"
              value={filters.departmentId}
              onChange={handleDepartmentChange}
              disabled={departmentsLoading}
            >
              <option value="">
                {departmentsLoading
                  ? "Loading departments..."
                  : "All Departments"}
              </option>

              {departments.map((department) => (
                <option
                  key={department.id}
                  value={department.id}
                >
                  {department.code
                    ? `${department.code} - ${department.name}`
                    : department.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="studentUniversityId">
              <Users size={15} />
              University Student ID
            </label>

            <input
              id="studentUniversityId"
              name="studentUniversityId"
              type="text"
              placeholder="Enter university student ID"
              value={filters.studentUniversityId}
              onChange={handleStudentIdChange}
            />
          </div>

          <div className={styles.filterActions}>
            <button type="submit" className={styles.searchButton}>
              <Search size={17} />
              Search
            </button>

            <button
              type="button"
              className={styles.resetButton}
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      <section className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Submitted preferences</h2>
            <p>
              {loading
                ? "Loading preference records..."
                : `${pagination.total.toLocaleString()} preference records found`}
            </p>
          </div>

          {!loading && !error && preferences.length > 0 && (
            <span className={styles.recordRange}>
              Showing {startRecord}–{endRecord} of{" "}
              {pagination.total.toLocaleString()}
            </span>
          )}
        </div>

        {error ? (
          <div className={styles.errorState}>
            <AlertCircle size={22} />
            <div>
              <strong>Unable to load student preferences</strong>
              <p>{error}</p>
            </div>
          </div>
        ) : loading ? (
          <div className={styles.loadingState}>
            <RefreshCw size={22} className={styles.spinning} />
            <span>Loading student preferences...</span>
          </div>
        ) : preferences.length === 0 ? (
          <div className={styles.emptyState}>
            <ClipboardList size={32} />
            <strong>No preference records found</strong>
            <p>
              No submitted preferences match the selected filters.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>University ID</th>
                    <th>Department</th>
                    <th>Rank</th>
                    <th>Selection period</th>
                    <th>Period status</th>
                    <th>Submitted by</th>
                    <th>Submitted date</th>
                  </tr>
                </thead>

                <tbody>
                  {preferences.map((preference, index) => {
                    const studentName = getStudentName(preference);
                    const periodStatus =
                      preference?.selectionPeriod?.status;

                    return (
                      <tr
                        key={
                          preference.id ??
                          `${preference.studentId}-${preference.preferenceRank}-${index}`
                        }
                      >
                        <td>
                          <div className={styles.studentCell}>
                            <div className={styles.avatar}>
                              {studentName.charAt(0).toUpperCase()}
                            </div>
                            <span>{studentName}</span>
                          </div>
                        </td>

                        <td>
                          <span className={styles.studentId}>
                            {getStudentIdentifier(preference)}
                          </span>
                        </td>

                        <td>
                          <div className={styles.departmentCell}>
                            <strong>
                              {getDepartmentCode(preference)}
                            </strong>
                            <span>
                              {getDepartmentName(preference)}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className={styles.rank}>
                            #{preference.preferenceRank ?? "—"}
                          </span>
                        </td>

                        <td>
                          <div className={styles.periodCell}>
                            <CalendarDays size={14} />
                            <span>
                              {getSelectionPeriodName(preference)}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`${styles.status} ${getStatusClass(periodStatus)}`}
                          >
                            {periodStatus === "COMPLETED" && (
                              <CheckCircle2 size={13} />
                            )}

                            {periodStatus === "CANCELLED" && (
                              <XCircle size={13} />
                            )}

                            {formatStatus(periodStatus)}
                          </span>
                        </td>

                        <td>
                          <div className={styles.submitterCell}>
                            <UserRound size={14} />
                            <span>
                              {preference?.submitter?.name ?? "—"}
                            </span>
                          </div>
                        </td>

                        <td>
                          <div className={styles.dateCell}>
                            <Clock size={14} />
                            <span>
                              {formatDate(
                                preference.submittedAt ??
                                preference.createdAt
                              )}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={styles.pagination}>
              <span>
                Showing {startRecord}–{endRecord} of{" "}
                {pagination.total.toLocaleString()} records
                <span className={styles.pageInfo}>
                  {" "}· Page {pagination.page} of{" "}
                  {pagination.totalPages}
                </span>
              </span>

              <div className={styles.paginationActions}>
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1 || loading}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={
                    pagination.page >= pagination.totalPages || loading
                  }
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default StudentPreferences;
