import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CheckCircle2,
  GraduationCap,
  RefreshCw,
  Users,
  UserRound,
  Accessibility,
  Globe,
  AlertCircle,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowStatistics,
} from "../../../../services/coordinator/allocationWorkflowService";

import styles from "./AllocationStatistics.module.css";

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const getDisplayValue = (value, fallback = "—") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.label ||
      value.title ||
      value.code ||
      value.status ||
      fallback
    );
  }

  return String(value);
};

const formatNumber = (value) =>
  toNumber(value).toLocaleString();

const formatPercentage = (value) => {
  const number = toNumber(value);

  return `${Number.isInteger(number) ? number : number.toFixed(1)}%`;
};

const getDistributionEntries = (distribution) => {
  if (!distribution || typeof distribution !== "object") {
    return [];
  }

  return Object.entries(distribution)
    .map(([label, value]) => ({
      label,
      value: toNumber(value),
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);
};

const getDepartmentName = (department) =>
  getDisplayValue(department?.name, "Unnamed Department");

const AllocationStatistics = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [periods, setPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || ""
  );

  const [statisticsData, setStatisticsData] = useState(null);
  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingStatistics, setLoadingStatistics] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadPeriods = useCallback(async () => {
    try {
      setError("");

      const overview = await getAllocationWorkflowOverview();
      const availablePeriods = Array.isArray(overview?.periods)
        ? overview.periods
        : [];

      setPeriods(availablePeriods);

      const requestedId = searchParams.get("selectionPeriodId");

      const validRequestedPeriod = availablePeriods.find(
        (period) => period.id === requestedId
      );

      const nextPeriodId =
        validRequestedPeriod?.id || availablePeriods[0]?.id || "";

      setSelectedPeriodId(nextPeriodId);

      if (nextPeriodId !== requestedId) {
        const nextParams = new URLSearchParams(searchParams);

        if (nextPeriodId) {
          nextParams.set("selectionPeriodId", nextPeriodId);
        } else {
          nextParams.delete("selectionPeriodId");
        }

        setSearchParams(nextParams, { replace: true });
      }

      return nextPeriodId;
    } catch (err) {
      setError(err.message || "Failed to load selection periods.");
      return "";
    } finally {
      setLoadingPeriods(false);
    }
  }, [searchParams, setSearchParams]);

  const loadStatistics = useCallback(async (periodId) => {
    if (!periodId) {
      setStatisticsData(null);
      return;
    }

    try {
      setLoadingStatistics(true);
      setError("");

      const result = await getAllocationWorkflowStatistics(periodId);

      setStatisticsData(result || null);
    } catch (err) {
      setStatisticsData(null);
      setError(err.message || "Failed to load allocation statistics.");
    } finally {
      setLoadingStatistics(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPeriods();
  }, [loadPeriods]);

  useEffect(() => {
    if (selectedPeriodId) {
      loadStatistics(selectedPeriodId);
    } else if (!loadingPeriods) {
      setStatisticsData(null);
    }
  }, [selectedPeriodId, loadingPeriods, loadStatistics]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);

    const nextParams = new URLSearchParams(searchParams);

    if (periodId) {
      nextParams.set("selectionPeriodId", periodId);
    } else {
      nextParams.delete("selectionPeriodId");
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      const overview = await getAllocationWorkflowOverview();
      const availablePeriods = Array.isArray(overview?.periods)
        ? overview.periods
        : [];

      setPeriods(availablePeriods);

      const stillExists = availablePeriods.some(
        (period) => period.id === selectedPeriodId
      );

      const periodId = stillExists
        ? selectedPeriodId
        : availablePeriods[0]?.id || "";

      setSelectedPeriodId(periodId);

      if (periodId) {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set("selectionPeriodId", periodId);
        setSearchParams(nextParams, { replace: true });

        await loadStatistics(periodId);
      } else {
        setStatisticsData(null);
        setRefreshing(false);
      }
    } catch (err) {
      setError(err.message || "Failed to refresh allocation statistics.");
      setRefreshing(false);
    }
  };

  const statistics = statisticsData?.statistics || null;
  const publishedVersion = statisticsData?.publishedVersion || null;

  const selectedPeriod = periods.find(
    (period) => period.id === selectedPeriodId
  );

  const genderData = useMemo(() => {
    const gender = statistics?.byGender || {};

    return {
      allocated: getDistributionEntries(gender.allocated),
      unallocated: getDistributionEntries(gender.unallocated),
    };
  }, [statistics]);

  const regionData = useMemo(() => {
    const regions = statistics?.byRegion || {};

    return {
      allocated: getDistributionEntries(regions.allocated),
      unallocated: getDistributionEntries(regions.unallocated),
    };
  }, [statistics]);

  const departmentData = useMemo(() => {
    const departments = Array.isArray(statistics?.byDepartment)
      ? statistics.byDepartment
      : [];

    return [...departments].sort(
      (a, b) => toNumber(b.allocated) - toNumber(a.allocated)
    );
  }, [statistics]);

  const totalStudents = toNumber(statistics?.totalStudents);
  const allocatedStudents = toNumber(statistics?.allocatedStudents);
  const unallocatedStudents = toNumber(statistics?.unallocatedStudents);
  const allocationRate = toNumber(statistics?.allocationRate);

  const genderTotal = genderData.allocated.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const regionTotal = regionData.allocated.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const hasPublishedStatistics = Boolean(statistics);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link
            to={`/coordinator/allocation-workflow${
              selectedPeriodId
                ? `?selectionPeriodId=${encodeURIComponent(selectedPeriodId)}`
                : ""
            }`}
            className={styles.backLink}
          >
            <ArrowLeft size={16} />
            Back to Allocation Workflow
          </Link>

          <div className={styles.titleRow}>
            <div className={styles.titleIcon}>
              <BarChart3 size={23} />
            </div>

            <div>
              <h1>Allocation Statistics</h1>
              <p>
                Analyze student allocation results and distribution across
                departments, gender, and regions.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loadingPeriods || loadingStatistics || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      <section className={styles.periodSection}>
        <div className={styles.periodField}>
          <label htmlFor="statisticsPeriod">Selection Period</label>
          <select
            id="statisticsPeriod"
            value={selectedPeriodId}
            onChange={handlePeriodChange}
            disabled={loadingPeriods || periods.length === 0}
          >
            {periods.length === 0 && (
              <option value="">No selection periods available</option>
            )}

            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {getDisplayValue(period.name, "Unnamed Period")}
              </option>
            ))}
          </select>
        </div>

        {selectedPeriod && (
          <div className={styles.periodMeta}>
            <span>
              {getDisplayValue(selectedPeriod.type, "Selection Period")}
            </span>
            <span className={styles.metaDivider} />
            <span>
              {getDisplayValue(selectedPeriod.status, "Unknown Status")}
            </span>
          </div>
        )}
      </section>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={handleRefresh}>
            Retry
          </button>
        </div>
      )}

      {loadingPeriods || loadingStatistics ? (
        <div className={styles.stateContainer}>
          <RefreshCw size={25} className={styles.spinning} />
          <p>Loading allocation statistics...</p>
        </div>
      ) : !hasPublishedStatistics ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <BarChart3 size={27} />
          </div>

          <h2>Allocation Statistics Unavailable</h2>

          <p>
            {periods.length === 0
              ? "There are no selection periods available."
              : "Statistics are available after a final allocation version has been published for this selection period."}
          </p>

          {selectedPeriodId && (
            <Link
              to={`/coordinator/allocation-workflow?selectionPeriodId=${encodeURIComponent(
                selectedPeriodId
              )}`}
              className={styles.workflowLink}
            >
              View Allocation Workflow
            </Link>
          )}
        </div>
      ) : (
        <>
          <section className={styles.versionInfo}>
            <div className={styles.versionIcon}>
              <CheckCircle2 size={19} />
            </div>

            <div className={styles.versionText}>
              <strong>
                Published Final Allocation Version{" "}
                {publishedVersion?.versionNumber ?? "—"}
              </strong>
              <span>
                {publishedVersion?.approvedAt
                  ? `Approved ${new Date(
                      publishedVersion.approvedAt
                    ).toLocaleDateString()}`
                  : "Published allocation statistics"}
              </span>
            </div>

            <span className={styles.publishedBadge}>Published</span>
          </section>

          <section className={styles.metricsGrid}>
            <div className={styles.metricCard}>
              <div className={styles.metricIcon}>
                <Users size={20} />
              </div>
              <div>
                <span>Total Students</span>
                <strong>{formatNumber(totalStudents)}</strong>
                <small>Students included in the allocation</small>
              </div>
            </div>

            <div className={styles.metricCard}>
              <div className={`${styles.metricIcon} ${styles.allocatedIcon}`}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span>Allocated Students</span>
                <strong>{formatNumber(allocatedStudents)}</strong>
                <small>Students assigned to departments</small>
              </div>
            </div>

            <div className={styles.metricCard}>
              <div className={`${styles.metricIcon} ${styles.unallocatedIcon}`}>
                <UserRound size={20} />
              </div>
              <div>
                <span>Unallocated Students</span>
                <strong>{formatNumber(unallocatedStudents)}</strong>
                <small>Students without an allocation</small>
              </div>
            </div>

            <div className={styles.metricCard}>
              <div className={`${styles.metricIcon} ${styles.rateIcon}`}>
                <BarChart3 size={20} />
              </div>
              <div>
                <span>Allocation Rate</span>
                <strong>{formatPercentage(allocationRate)}</strong>
                <small>Percentage of students allocated</small>
              </div>
            </div>
          </section>

          <section className={styles.allocationProgressSection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>Allocation Performance</h2>
                <p>Allocated and unallocated student distribution.</p>
              </div>
              <strong>{formatPercentage(allocationRate)}</strong>
            </div>

            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label="Allocation rate"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(100, Math.max(0, allocationRate))}
            >
              <div
                className={styles.progressFill}
                style={{
                  width: `${Math.min(100, Math.max(0, allocationRate))}%`,
                }}
              />
            </div>

            <div className={styles.progressLegend}>
              <span>
                <i className={styles.allocatedDot} />
                Allocated: {formatNumber(allocatedStudents)}
              </span>
              <span>
                <i className={styles.unallocatedDot} />
                Unallocated: {formatNumber(unallocatedStudents)}
              </span>
            </div>
          </section>

          <div className={styles.distributionGrid}>
            <section className={styles.dataSection}>
              <div className={styles.sectionHeading}>
                <div className={styles.headingWithIcon}>
                  <UserRound size={19} />
                  <div>
                    <h2>Gender Distribution</h2>
                    <p>Allocated students by gender.</p>
                  </div>
                </div>
                <span className={styles.sectionCount}>
                  {formatNumber(genderTotal)}
                </span>
              </div>

              {genderData.allocated.length === 0 ? (
                <p className={styles.noData}>No gender distribution data.</p>
              ) : (
                <div className={styles.distributionList}>
                  {genderData.allocated.map((item) => {
                    const percentage =
                      genderTotal > 0
                        ? (item.value / genderTotal) * 100
                        : 0;

                    return (
                      <div className={styles.distributionItem} key={item.label}>
                        <div className={styles.distributionHeader}>
                          <span>{item.label}</span>
                          <strong>
                            {formatNumber(item.value)}
                            <small> ({formatPercentage(percentage)})</small>
                          </strong>
                        </div>

                        <div className={styles.smallProgressTrack}>
                          <div
                            className={styles.genderProgress}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {genderData.unallocated.length > 0 && (
                <div className={styles.secondaryBreakdown}>
                  <strong>Unallocated by gender</strong>
                  {genderData.unallocated.map((item) => (
                    <span key={item.label}>
                      {item.label}: {formatNumber(item.value)}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className={styles.dataSection}>
              <div className={styles.sectionHeading}>
                <div className={styles.headingWithIcon}>
                  <Globe size={19} />
                  <div>
                    <h2>Regional Distribution</h2>
                    <p>Allocated students by region.</p>
                  </div>
                </div>
                <span className={styles.sectionCount}>
                  {formatNumber(regionTotal)}
                </span>
              </div>

              {regionData.allocated.length === 0 ? (
                <p className={styles.noData}>No regional distribution data.</p>
              ) : (
                <div className={styles.distributionList}>
                  {regionData.allocated.map((item) => {
                    const percentage =
                      regionTotal > 0
                        ? (item.value / regionTotal) * 100
                        : 0;

                    return (
                      <div className={styles.distributionItem} key={item.label}>
                        <div className={styles.distributionHeader}>
                          <span>{item.label}</span>
                          <strong>
                            {formatNumber(item.value)}
                            <small> ({formatPercentage(percentage)})</small>
                          </strong>
                        </div>

                        <div className={styles.smallProgressTrack}>
                          <div
                            className={styles.regionProgress}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {regionData.unallocated.length > 0 && (
                <div className={styles.secondaryBreakdown}>
                  <strong>Unallocated by region</strong>
                  {regionData.unallocated.map((item) => (
                    <span key={item.label}>
                      {item.label}: {formatNumber(item.value)}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className={styles.additionalMetrics}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>Additional Student Statistics</h2>
                <p>Special student categories included in the allocation.</p>
              </div>
            </div>

            <div className={styles.additionalGrid}>
              <div className={styles.additionalItem}>
                <div className={styles.additionalIcon}>
                  <Globe size={19} />
                </div>
                <div>
                  <span>Developing Region Students</span>
                  <strong>
                    {formatNumber(statistics.developingRegionStudents)}
                  </strong>
                </div>
              </div>

              <div className={styles.additionalItem}>
                <div className={styles.additionalIcon}>
                  <Accessibility size={19} />
                </div>
                <div>
                  <span>Verified Disability Students</span>
                  <strong>
                    {formatNumber(statistics.studentsWithVerifiedDisability)}
                  </strong>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.departmentSection}>
            <div className={styles.sectionHeading}>
              <div className={styles.headingWithIcon}>
                <Building2 size={19} />
                <div>
                  <h2>Department Allocation Results</h2>
                  <p>
                    Number of students allocated to each department.
                  </p>
                </div>
              </div>

              <span className={styles.sectionCount}>
                {departmentData.length} departments
              </span>
            </div>

            {departmentData.length === 0 ? (
              <p className={styles.noData}>
                No department allocation records are available.
              </p>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Department Code</th>
                      <th>School</th>
                      <th>Allocated Students</th>
                    </tr>
                  </thead>

                  <tbody>
                    {departmentData.map((department, index) => (
                      <tr
                        key={
                          department.id ||
                          department.code ||
                          `${getDepartmentName(department)}-${index}`
                        }
                      >
                        <td>
                          <strong>{getDepartmentName(department)}</strong>
                        </td>

                        <td>
                          {getDisplayValue(department.code)}
                        </td>

                        <td>
                          {getDisplayValue(department.school?.name)}
                        </td>

                        <td>
                          <span className={styles.allocatedCount}>
                            <GraduationCap size={16} />
                            {formatNumber(department.allocated)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <div className={styles.infoNote}>
        <AlertCircle size={17} />
        <p>
          Statistics are based on the published final allocation version for
          the selected period. If a period has no published version, its
          allocation statistics are unavailable rather than assumed to be
          zero.
        </p>
      </div>
    </div>
  );
};

export default AllocationStatistics;