
import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  GraduationCap,
  MapPin,
  RefreshCw,
  School,
  Trophy,
} from "lucide-react";

import {
  getMyLatestAllocation,
  getMyAllocationDetails,
} from "../../../../services/student/studentPreferenceService.js";

import styles from "./PlacementResult.module.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  return value;
};

const formatLabel = (value) => {
  if (!value) return "Not available";

  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

function PlacementResult() {
  const [result, setResult] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [student, setStudent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");

  const loadPlacementResult = async () => {
    setLoading(true);
    setError("");
    setDetailsError("");

    try {
      const [latestResponse, detailsResponse] =
        await Promise.allSettled([
          getMyLatestAllocation(),
          getMyAllocationDetails(),
        ]);

      if (latestResponse.status === "rejected") {
        throw latestResponse.reason;
      }

      const latestData = latestResponse.value?.data;

      setStudent(latestData?.student || null);
      setResult(latestData?.allocation || null);

      if (detailsResponse.status === "fulfilled") {
        const detailsData = detailsResponse.value?.data;

        setAllocations(
          Array.isArray(detailsData?.allocations)
            ? detailsData.allocations
            : []
        );

        if (!latestData?.student && detailsData?.student) {
          setStudent(detailsData.student);
        }
      } else {
        setAllocations([]);
        setDetailsError(
          detailsResponse.reason?.message ||
            "Unable to load allocation details."
        );
      }
    } catch (err) {
      setError(
        err.message || "Failed to load your placement result."
      );
      setResult(null);
      setAllocations([]);
      setStudent(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlacementResult();
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <RefreshCw className={styles.spinner} size={28} />
        <p>Loading your placement result...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Placement Result</h1>
            <p>View your published department allocation.</p>
          </div>
        </div>

        <div className={styles.errorState}>
          <div className={styles.stateIcon}>
            <Award size={28} />
          </div>

          <h2>Unable to load placement result</h2>
          <p>{error}</p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={loadPlacementResult}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Placement Result</h1>
            <p>View your published department allocation.</p>
          </div>

          <button
            type="button"
            className={styles.refreshButton}
            onClick={loadPlacementResult}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className={styles.emptyState}>
          <div className={styles.stateIcon}>
            <GraduationCap size={34} />
          </div>

          <h2>No placement result published yet</h2>
          <p>
            Your department allocation will appear here after
            the university publishes the placement results.
          </p>
        </div>
      </div>
    );
  }

  const department = result.department || {};
  const school = department.school || {};
  const campus = department.campus || {};

  const allocationVersion = result.allocationVersion || {};
  const selectionPeriod =
    allocationVersion.selectionPeriod || {};

  return (
    <div className={styles.page}>
      {/* PAGE HEADER */}
      <div className={styles.pageHeader}>
        <div>
          <h1>Placement Result</h1>
          <p>
            View your officially published department allocation.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={loadPlacementResult}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* STUDENT INFORMATION */}
      <section className={styles.studentInfo}>
        <div className={styles.studentIcon}>
          <GraduationCap size={25} />
        </div>

        <div>
          <span className={styles.sectionEyebrow}>
            STUDENT INFORMATION
          </span>

          <h2>
            {formatValue(student?.universityStudentId)}
          </h2>

          <p>
            Enrollment Year:{" "}
            {formatValue(student?.enrollmentYear)}
          </p>
        </div>
      </section>

      {/* LATEST ALLOCATION */}
      <section className={styles.resultSection}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              OFFICIAL PLACEMENT
            </span>
            <h2>Your Allocated Department</h2>
          </div>

          <span className={styles.statusBadge}>
            {formatLabel(result.status)}
          </span>
        </div>

        <div className={styles.departmentCard}>
          <div className={styles.departmentIcon}>
            <Trophy size={30} />
          </div>

          <div className={styles.departmentContent}>
            <span className={styles.departmentCode}>
              {formatValue(department.code)}
            </span>

            <h3>{formatValue(department.name)}</h3>

            <p>
              <School size={16} />
              {formatValue(school.name)}
            </p>

            <p>
              <MapPin size={16} />
              {formatValue(campus.name)}
            </p>
          </div>
        </div>

        <div className={styles.statistics}>
          <div className={styles.statItem}>
            <div className={styles.statIcon}>
              <Award size={19} />
            </div>
            <div>
              <span>Preference Rank</span>
              <strong>
                {result.preferenceRank
                  ? `#${result.preferenceRank}`
                  : "Not available"}
              </strong>
            </div>
          </div>

          <div className={styles.statItem}>
            <div className={styles.statIcon}>
              <Trophy size={19} />
            </div>
            <div>
              <span>Total Score</span>
              <strong>
                {result.totalScore !== null &&
                result.totalScore !== undefined
                  ? result.totalScore
                  : "Not available"}
              </strong>
            </div>
          </div>

          <div className={styles.statItem}>
            <div className={styles.statIcon}>
              <BookOpen size={19} />
            </div>
            <div>
              <span>Allocation Method</span>
              <strong>
                {formatLabel(result.allocationMethod)}
              </strong>
            </div>
          </div>
        </div>

        {result.reason && (
          <div className={styles.reason}>
            <strong>Allocation Reason</strong>
            <p>{result.reason}</p>
          </div>
        )}
      </section>

      {/* PUBLICATION INFORMATION */}
      <section className={styles.publicationSection}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              PUBLICATION INFORMATION
            </span>
            <h2>Allocation Details</h2>
          </div>
        </div>

        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <CalendarDays size={19} />
            <div>
              <span>Published Date</span>
              <strong>
                {formatDate(allocationVersion.approvedAt)}
              </strong>
            </div>
          </div>

          <div className={styles.detailItem}>
            <Award size={19} />
            <div>
              <span>Allocation Version</span>
              <strong>
                {formatValue(allocationVersion.versionNumber)}
              </strong>
            </div>
          </div>

          <div className={styles.detailItem}>
            <BookOpen size={19} />
            <div>
              <span>Selection Period</span>
              <strong>
                {formatValue(selectionPeriod.name)}
              </strong>
            </div>
          </div>

          <div className={styles.detailItem}>
            <Building2 size={19} />
            <div>
              <span>Period Type</span>
              <strong>
                {formatLabel(selectionPeriod.type)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* OTHER PUBLISHED ALLOCATIONS */}
      {allocations.length > 1 && (
        <section className={styles.historySection}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionEyebrow}>
                PREVIOUS PUBLICATIONS
              </span>
              <h2>Other Published Allocations</h2>
            </div>
          </div>

          {detailsError && (
            <p className={styles.detailsWarning}>
              {detailsError}
            </p>
          )}

          <div className={styles.allocationList}>
            {allocations
              .filter((item) => item.id !== result.id)
              .map((item) => (
                <div
                  className={styles.allocationItem}
                  key={item.id}
                >
                  <div>
                    <h3>
                      {item.department?.name ||
                        "Department not available"}
                    </h3>

                    <p>
                      {item.allocationVersion?.selectionPeriod
                        ?.name || "Selection period not available"}
                    </p>

                    <span>
                      Preference Rank:{" "}
                      {item.preferenceRank
                        ? `#${item.preferenceRank}`
                        : "Not available"}
                    </span>
                  </div>

                  <div className={styles.allocationDate}>
                    <span>
                      Version{" "}
                      {formatValue(
                        item.allocationVersion?.versionNumber
                      )}
                    </span>
                    <strong>
                      {formatDate(
                        item.allocationVersion?.approvedAt
                      )}
                    </strong>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {detailsError && allocations.length <= 1 && (
        <p className={styles.detailsWarning}>
          {detailsError}
        </p>
      )}
    </div>
  );
}

export default PlacementResult;
