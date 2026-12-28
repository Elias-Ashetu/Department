
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getMySchoolDepartmentAllocationResults } from "../../../../services/dean/deanAllocationResultsService";
import styles from "./DepartmentAllocationResults.module.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatScore = (score) => {
  if (score === null || score === undefined || score === "") {
    return "—";
  }

  const parsedScore = Number(score);

  return Number.isFinite(parsedScore)
    ? parsedScore.toFixed(2)
    : "—";
};

const formatLabel = (value) => {
  if (!value) return "—";

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getStatusClass = (status) => {
  const normalizedStatus = String(status || "").toUpperCase();

  if (normalizedStatus === "ALLOCATED") return styles.allocated;
  if (normalizedStatus === "UNALLOCATED") return styles.unallocated;

  return styles.defaultStatus;
};

const DepartmentAllocationResults = () => {
  const { departmentId } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    if (!departmentId) {
      setError("A valid department was not specified.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response =
        await getMySchoolDepartmentAllocationResults(departmentId);

      setResult(response?.data || null);
    } catch (err) {
      setResult(null);
      setError(
        err.message || "Failed to load department allocation results."
      );
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  const department = result?.department;
  const school = result?.school;
  const versions = Array.isArray(result?.results) ? result.results : [];

  const totalStudents = useMemo(
    () =>
      versions.reduce(
        (total, version) => total + Number(version.totalStudents || 0),
        0
      ),
    [versions]
  );

  const totalAllocated = useMemo(
    () =>
      versions.reduce(
        (total, version) => total + Number(version.allocatedStudents || 0),
        0
      ),
    [versions]
  );

  const totalUnallocated = useMemo(
    () =>
      versions.reduce(
        (total, version) => total + Number(version.unallocatedStudents || 0),
        0
      ),
    [versions]
  );

  const handleBack = () => {
    navigate("/dean/allocation-results");
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>
          <div className={styles.spinner} />
          <p>Loading department allocation results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <span>←</span> Back to Allocation Results
        </button>

        <div className={styles.errorState}>
          <div className={styles.errorIcon}>!</div>
          <h2>Unable to Load Department Results</h2>
          <p>{error}</p>

          <button
            type="button"
            className={styles.retryButton}
            onClick={loadResults}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
        >
          <span>←</span> Back to Allocation Results
        </button>

        <div className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>
              Published Allocation Results
            </span>

            <h1>{department?.name || "Department Results"}</h1>

            <p>
              {department?.code || "—"} · {school?.name || "School"}
            </p>
          </div>

          <div className={styles.versionCount}>
            <strong>
              {result?.publishedVersions ?? versions.length}
            </strong>
            <span>Published Versions</span>
          </div>
        </div>
      </div>

      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total Results</span>
          <strong>{totalStudents}</strong>
          <span className={styles.statDescription}>
            Across published versions
          </span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>Allocated Students</span>
          <strong className={styles.allocatedNumber}>
            {totalAllocated}
          </strong>
          <span className={styles.statDescription}>
            Successfully allocated
          </span>
        </div>

        <div className={styles.statCard}>
          <span className={styles.statLabel}>Unallocated Students</span>
          <strong className={styles.unallocatedNumber}>
            {totalUnallocated}
          </strong>
          <span className={styles.statDescription}>
            Not allocated to this department
          </span>
        </div>
      </section>

      <section className={styles.resultsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Department Results</h2>
            <p>
              Student allocation records grouped by published version.
            </p>
          </div>
        </div>

        {versions.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>▤</div>
            <h3>No Published Results</h3>
            <p>
              There are currently no published allocation results for
              this department.
            </p>
          </div>
        ) : (
          <div className={styles.versionList}>
            {versions.map((version, index) => {
              const allocations = Array.isArray(version.allocations)
                ? version.allocations
                : [];

              return (
                <article
                  className={styles.versionCard}
                  key={`${version.selectionPeriod?.id || "period"}-${version.versionNumber ?? index}`}
                >
                  <div className={styles.versionHeader}>
                    <div>
                      <span className={styles.versionLabel}>
                        Version {version.versionNumber ?? index + 1}
                      </span>

                      <h3>
                        {version.selectionPeriod?.name ||
                          "Selection Period"}
                      </h3>

                      <p>
                        {formatLabel(version.selectionPeriod?.type)} ·{" "}
                        {formatLabel(version.selectionPeriod?.status)}
                      </p>
                    </div>

                    <span className={styles.publishedBadge}>
                      {formatLabel(
                        version.publishedVersionStatus || "PUBLISHED"
                      )}
                    </span>
                  </div>

                  <div className={styles.versionMeta}>
                    <span>
                      <strong>Published:</strong>{" "}
                      {formatDate(version.approvedAt)}
                    </span>

                    <span>
                      <strong>Total:</strong>{" "}
                      {version.totalStudents ?? 0}
                    </span>

                    <span>
                      <strong>Allocated:</strong>{" "}
                      {version.allocatedStudents ?? 0}
                    </span>

                    <span>
                      <strong>Unallocated:</strong>{" "}
                      {version.unallocatedStudents ?? 0}
                    </span>
                  </div>

                  {allocations.length === 0 ? (
                    <div className={styles.noRecords}>
                      No student records in this version.
                    </div>
                  ) : (
                    <div className={styles.tableWrapper}>
                      <table className={styles.resultsTable}>
                        <thead>
                          <tr>
                            <th>Student ID</th>
                            <th>Gender</th>
                            <th>Enrollment Year</th>
                            <th>Preference</th>
                            <th>Total Score</th>
                            <th>Status</th>
                            <th>Allocation Method</th>
                            <th>Reason</th>
                          </tr>
                        </thead>

                        <tbody>
                          {allocations.map((allocation) => (
                            <tr key={allocation.id}>
                              <td className={styles.studentId}>
                                {allocation.student?.universityStudentId ||
                                  allocation.studentId ||
                                  "—"}
                              </td>

                              <td>
                                {formatLabel(allocation.student?.gender)}
                              </td>

                              <td>
                                {allocation.student?.enrollmentYear ?? "—"}
                              </td>

                              <td>
                                {allocation.preferenceRank ?? "—"}
                              </td>

                              <td className={styles.score}>
                                {formatScore(allocation.totalScore)}
                              </td>

                              <td>
                                <span
                                  className={`${styles.statusBadge} ${getStatusClass(
                                    allocation.status
                                  )}`}
                                >
                                  {formatLabel(
                                    allocation.status || "UNKNOWN"
                                  )}
                                </span>
                              </td>

                              <td>
                                {formatLabel(allocation.allocationMethod)}
                              </td>

                              <td className={styles.reason}>
                                {allocation.reason || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default DepartmentAllocationResults;
