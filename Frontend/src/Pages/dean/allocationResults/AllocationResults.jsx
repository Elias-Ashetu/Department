import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMySchoolAllocationResults,
  getMySchoolAllocationSummary,
} from "../../../services/dean/deanAllocationResultsService";
import styles from "./AllocationResults.module.css";

function AllocationResults() {
  const navigate = useNavigate();

  const [results, setResults] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchAllocationResults = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [resultsResponse, summaryResponse] = await Promise.all([
        getMySchoolAllocationResults(),
        getMySchoolAllocationSummary(),
      ]);

      setResults(resultsResponse.data);
      setSummary(summaryResponse.data);
    } catch (err) {
      setError(err.message || "Failed to load allocation results.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllocationResults();
  }, [fetchAllocationResults]);

  const allocations = results?.allocations || [];

  const filteredAllocations = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return allocations.filter((allocation) => {
      const student = allocation.student || {};
      const department = allocation.department || {};
      const selectionPeriod = allocation.selectionPeriod || {};

      const matchesSearch =
        !search ||
        student.universityStudentId?.toLowerCase().includes(search) ||
        department.name?.toLowerCase().includes(search) ||
        department.code?.toLowerCase().includes(search) ||
        selectionPeriod.name?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" ||
        allocation.allocationStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [allocations, searchTerm, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleViewDepartmentResults = (departmentId) => {
    if (!departmentId) return;

    navigate(`/dean/allocation-results/departments/${departmentId}`);
  };

  if (loading) {
    return (
      <div className={styles.stateContainer}>
        <div className={styles.loader}></div>
        <p>Loading allocation results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <h3>Unable to load allocation results</h3>
        <p>{error}</p>
        <button type="button" onClick={fetchAllocationResults}>
          Try Again
        </button>
      </div>
    );
  }

  const school = results?.school || {};

  const totalVersions =
    summary?.publishedVersions ?? results?.totalPublishedVersions ?? 0;

  const totalAllocations = results?.totalSchoolAllocations ?? 0;

  const totalAllocated =
    summary?.summaries?.reduce(
      (total, version) => total + (version.totalAllocatedStudents || 0),
      0
    ) ?? 0;

  const totalUnallocated =
    summary?.summaries?.reduce(
      (total, version) => total + (version.totalUnallocatedStudents || 0),
      0
    ) ?? 0;

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Allocation Results</h1>
          <p>View published student allocation results for your school.</p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={fetchAllocationResults}
        >
          ↻ Refresh
        </button>
      </div>

      {/* School Information */}
      <section className={styles.schoolCard}>
        <div className={styles.schoolIcon}>▤</div>

        <div>
          <span className={styles.eyebrow}>YOUR SCHOOL</span>
          <h2>{school.name || "School information unavailable"}</h2>

          <p>{school.code ? `School Code: ${school.code}` : ""}</p>

          {school.description && <p>{school.description}</p>}
        </div>
      </section>

      {/* Statistics */}
      <section className={styles.statistics}>
        <div className={styles.statCard}>
          <span>Total Published Versions</span>
          <strong>{totalVersions}</strong>
        </div>

        <div className={styles.statCard}>
          <span>Total School Allocations</span>
          <strong>{totalAllocations}</strong>
        </div>

        <div className={styles.statCard}>
          <span>Allocated Students</span>
          <strong>{totalAllocated}</strong>
        </div>

        <div className={styles.statCard}>
          <span>Unallocated Students</span>
          <strong>{totalUnallocated}</strong>
        </div>
      </section>

      {/* Published Version Summary */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Published Version Summary</h2>
            <p>Overview of published allocation versions.</p>
          </div>
        </div>

        {!summary?.summaries?.length ? (
          <div className={styles.emptyState}>
            No published allocation versions found.
          </div>
        ) : (
          <div className={styles.versionGrid}>
            {summary.summaries.map((version) => (
              <article
                className={styles.versionCard}
                key={`${version.selectionPeriod?.id}-${version.versionNumber}`}
              >
                <div className={styles.versionTop}>
                  <span className={styles.versionBadge}>
                    Version {version.versionNumber}
                  </span>

                  <span className={styles.publishedBadge}>Published</span>
                </div>

                <h3>{version.selectionPeriod?.name || "Selection Period"}</h3>

                <p className={styles.versionDate}>
                  Published: {formatDate(version.publishedAt)}
                </p>

                <div className={styles.versionStats}>
                  <div>
                    <strong>{version.totalSchoolResults ?? 0}</strong>
                    <span>Total Results</span>
                  </div>

                  <div>
                    <strong>{version.totalAllocatedStudents ?? 0}</strong>
                    <span>Allocated</span>
                  </div>

                  <div>
                    <strong>{version.totalUnallocatedStudents ?? 0}</strong>
                    <span>Unallocated</span>
                  </div>
                </div>

                {/* Department Breakdown */}
                <div className={styles.departmentList}>
                  <div className={styles.departmentHeader}>
                    <div>
                      <h4>Department Breakdown</h4>
                      <p>View allocation results by department</p>
                    </div>

                    <span className={styles.departmentCount}>
                      {version.departments?.length || 0} Departments
                    </span>
                  </div>

                  {version.departments?.length ? (
                    <div className={styles.departmentItems}>
                      {version.departments.map((department) => (
                        <div
                          className={styles.departmentRow}
                          key={department.departmentId}
                        >
                          <div className={styles.departmentInfo}>
                            <div className={styles.departmentIcon}>▤</div>

                            <div className={styles.departmentDetails}>
                              <strong>{department.departmentName}</strong>
                              <span>{department.departmentCode}</span>
                            </div>
                          </div>

                          <div className={styles.departmentRight}>
                            <div className={styles.allocatedInfo}>
                              <strong>
                                {department.allocatedStudents ?? 0}
                              </strong>
                              <span>Allocated</span>
                            </div>

                            <button
                              type="button"
                              className={styles.viewDepartmentButton}
                              onClick={() =>
                                handleViewDepartmentResults(
                                  department.departmentId
                                )
                              }
                              disabled={!department.departmentId}
                            >
                              View Results
                              <span className={styles.buttonArrow}>→</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.departmentEmpty}>
                      No department breakdown available.
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Student Allocation Results */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Student Allocation Results</h2>
            <p>
              Showing {filteredAllocations.length} of {allocations.length}{" "}
              allocation records.
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className={styles.filters}>
          <input
            type="search"
            placeholder="Search student ID, department..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="ALLOCATED">Allocated</option>
            <option value="UNALLOCATED">Unallocated</option>
          </select>
        </div>

        {filteredAllocations.length === 0 ? (
          <div className={styles.emptyState}>
            No allocation results match your search.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.resultsTable}>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Department</th>
                  <th>Selection Period</th>
                  <th>Version</th>
                  <th>Preference Rank</th>
                  <th>Total Score</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredAllocations.map((allocation) => (
                  <tr key={allocation.allocationId}>
                    <td>
                      <strong>
                        {allocation.student?.universityStudentId || "—"}
                      </strong>
                    </td>

                    <td>{allocation.department?.name || "—"}</td>

                    <td>{allocation.selectionPeriod?.name || "—"}</td>

                    <td>{allocation.versionNumber ?? "—"}</td>

                    <td>{allocation.preferenceRank ?? "—"}</td>

                    <td>{allocation.totalScore ?? "—"}</td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          allocation.allocationStatus === "ALLOCATED"
                            ? styles.allocated
                            : styles.unallocated
                        }`}
                      >
                        {allocation.allocationStatus || "UNKNOWN"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AllocationResults;