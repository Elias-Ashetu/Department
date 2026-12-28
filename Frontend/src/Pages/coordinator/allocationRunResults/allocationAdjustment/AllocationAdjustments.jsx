
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Eye,
  Loader2,
} from "lucide-react";

import styles from "./AllocationAdjustments.module.css";

import {
  getAllocationAdjustmentCandidates,
} from "../../../../services/coordinator/allocationRunService";

// ============================================
// RESPONSE NORMALIZER
// ============================================

const getRows = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.candidates)) return response.candidates;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data?.candidates)) {
    return response.data.candidates;
  }
  if (Array.isArray(response?.data?.results)) {
    return response.data.results;
  }
  if (Array.isArray(response?.data)) return response.data;

  return [];
};

const getStudent = (item) => item?.student || item;

// ============================================
// MAIN COMPONENT
// ============================================

export default function AllocationAdjustments() {
  const { runId } = useParams();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [departmentId, setDepartmentId] = useState("");

  // ============================================
  // FETCH ALLOCATION CANDIDATES
  // ============================================

  const fetchCandidates = useCallback(
    async (showRefresh = false) => {
      if (!runId) {
        setError("Allocation run ID is missing.");
        setLoading(false);
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getAllocationAdjustmentCandidates(
          runId,
          {
            search,
            status,
            departmentId,
          }
        );

        setCandidates(getRows(response));
      } catch (err) {
        setError(
          err.message || "Failed to load allocation candidates."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [runId, search, status, departmentId]
  );

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  // ============================================
  // GET DEPARTMENTS FROM CANDIDATES
  // ============================================

  const departments = useMemo(() => {
    const map = new Map();

    candidates.forEach((item) => {
      const department =
        item.department || getStudent(item).department;

      if (department?.id) {
        map.set(String(department.id), department);
      }
    });

    return Array.from(map.values());
  }, [candidates]);

  // ============================================
  // STUDENT INFORMATION HELPERS
  // ============================================

  const studentNumber = (item) => {
    const student = getStudent(item);

    return (
      student?.universityStudentId ||
      student?.studentNumber ||
      student?.studentId ||
      item?.studentId ||
      "—"
    );
  };

  const currentDepartment = (item) => {
    const department =
      item?.department || getStudent(item)?.department;

    return (
      department?.name ||
      department?.code ||
      "Not allocated"
    );
  };

  const studentStatus = (item) => {
    return String(
      item?.status || item?.allocationStatus || ""
    ).toUpperCase();
  };

  // ============================================
  // NAVIGATE TO STUDENT MANAGEMENT PAGE
  // ============================================

  const handleManageStudent = (item) => {
    const student = getStudent(item);

    // Backend adjustment endpoints require the student profile ID.
    const studentId = item?.studentId || student?.id;

    if (!studentId) {
      setError("Unable to identify this student's profile ID.");
      return;
    }

    navigate(
      `/coordinator/allocation-adjustments/${runId}/students/${studentId}`
    );
  };

  // ============================================
  // BACK TO ALLOCATION RESULTS
  // ============================================

  const handleBack = () => {
    navigate(-1);
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className={styles.page}>
      {/* PAGE HEADER */}
      <header className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <ArrowLeft size={18} />
          Back to Results
        </button>

        <div className={styles.heading}>
          <div>
            <h1>Allocation Adjustments</h1>
            <p>
              Review student allocations and manage allocation changes.
            </p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={() => fetchCandidates(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spin : ""}
            />
            Refresh
          </button>
        </div>
      </header>

      {/* ERROR MESSAGE */}
      {error && (
        <div className={styles.errorMessage}>
          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchCandidates()}
          >
            Try again
          </button>
        </div>
      )}

      {/* FILTER SECTION */}
      <section className={styles.filterSection}>
        <div className={styles.searchBox}>
          <Search size={18} />

          <input
            type="text"
            placeholder="Search student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="ALLOCATED">Allocated</option>
          <option value="UNALLOCATED">Unallocated</option>
        </select>

        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
        >
          <option value="">All departments</option>

          {departments.map((department) => (
            <option
              key={department.id}
              value={department.id}
            >
              {department.name || department.code}
            </option>
          ))}
        </select>
      </section>

      {/* STUDENT CANDIDATES TABLE */}
      <section className={styles.tableSection}>
        <div className={styles.sectionHeading}>
          <h2>Student Candidates</h2>

          <span>
            {candidates.length} students
          </span>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <Loader2
              className={styles.spin}
              size={28}
            />
            <p>Loading candidates...</p>
          </div>
        ) : candidates.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No students found</h3>
            <p>
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Preference Rank</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {candidates.map((item) => {
                  const student = getStudent(item);

                  const id = item.studentId || student.id;

                  const allocated =
                    studentStatus(item) === "ALLOCATED";

                  return (
                    <tr key={id}>
                      <td>
                        {studentNumber(item)}
                      </td>

                      <td>
                        {currentDepartment(item)}
                      </td>

                      <td>
                        <span
                          className={`${styles.statusBadge} ${
                            allocated
                              ? styles.allocated
                              : styles.unallocated
                          }`}
                        >
                          {allocated
                            ? "Allocated"
                            : "Unallocated"}
                        </span>
                      </td>

                      <td>
                        {item.preferenceRank ?? "—"}
                      </td>

                      <td>
                        <button
                          type="button"
                          className={styles.viewButton}
                          onClick={() =>
                            handleManageStudent(item)
                          }
                        >
                          <Eye size={16} />
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
