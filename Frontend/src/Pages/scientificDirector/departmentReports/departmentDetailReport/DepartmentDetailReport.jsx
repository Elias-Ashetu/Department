
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  RefreshCw,
  School,
  UserRound,
  Users,
} from "lucide-react";

import {
  getDepartmentDetailReport,
} from "../../../../services/scientificDirector/departmentReportService";

import {
  getSelectionPeriods,
} from "../../../../services/scientificDirector/selectionPeriodService";

import styles from "./DepartmentDetailReport.module.css";

const getResponseData = (response) => response?.data ?? response ?? {};

const getSelectionPeriodList = (response) => {
  const data = response?.data ?? response ?? {};

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.data)) return data.data;

  return (
    data.selectionPeriods ||
    data.periods ||
    data.items ||
    data.results ||
    []
  );
};

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString();

const formatPercentage = (value) =>
  `${Number(value ?? 0).toFixed(1)}%`;

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getOccupancyClass = (rate) => {
  const value = Number(rate ?? 0);

  if (value >= 100) return styles.full;
  if (value >= 80) return styles.high;
  if (value >= 50) return styles.medium;

  return styles.low;
};

export default function DepartmentDetailReport() {
  const { departmentId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedPeriodId = searchParams.get("selectionPeriodId") || "";

  const requestIdRef = useRef(0);

  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    requestedPeriodId
  );

  const [detail, setDetail] = useState(null);
  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");

  const department = detail?.department || {};
  const capacity = detail?.capacity;
  const allocationSummary = detail?.allocationSummary;

  const headAssignments = useMemo(
    () => department.headAssignments || [],
    [department.headAssignments]
  );

  const selectedPeriod = selectionPeriods.find(
    (period) => period.id === selectedPeriodId
  );

  // Load available selection periods.
  const loadSelectionPeriods = useCallback(async () => {
    try {
      setLoadingPeriods(true);

      const response = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      const periods = getSelectionPeriodList(response);

      setSelectionPeriods(periods);

      const requestedExists = periods.some(
        (period) => period.id === requestedPeriodId
      );

      if (requestedExists) {
        setSelectedPeriodId(requestedPeriodId);
        return;
      }

      if (!requestedPeriodId) {
        const availablePeriod = periods.find((period) =>
          ["CLOSED", "COMPLETED"].includes(period.status)
        );

        const fallbackId =
          availablePeriod?.id || periods[0]?.id || "";

        setSelectedPeriodId(fallbackId);

        if (fallbackId) {
          setSearchParams(
            { selectionPeriodId: fallbackId },
            { replace: true }
          );
        }
      } else {
        setSelectedPeriodId("");
        setSearchParams({}, { replace: true });
      }
    } catch (err) {
      setError(
        err.message || "Unable to load selection periods."
      );
    } finally {
      setLoadingPeriods(false);
    }
  }, [requestedPeriodId, setSearchParams]);

  // Load the selected department report.
  const loadDepartmentDetail = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (!departmentId || !selectedPeriodId) {
      setDetail(null);
      setLoadingDetail(false);
      return;
    }

    try {
      setLoadingDetail(true);
      setError("");
      setDetail(null);

      const response = await getDepartmentDetailReport(
        departmentId,
        selectedPeriodId
      );

      if (currentRequestId !== requestIdRef.current) return;

      const report = getResponseData(response);

      if (!report?.department) {
        setDetail(null);
        return;
      }

      setDetail(report);
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;

      setDetail(null);
      setError(
        err.message || "Unable to load department details."
      );
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setLoadingDetail(false);
      }
    }
  }, [departmentId, selectedPeriodId]);

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  useEffect(() => {
    loadDepartmentDetail();

    return () => {
      requestIdRef.current += 1;
    };
  }, [loadDepartmentDetail]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);
    setDetail(null);
    setError("");

    setSearchParams(
      periodId ? { selectionPeriodId: periodId } : {},
      { replace: true }
    );
  };

  const handleBack = () => {
    navigate(
      `/scientific-director/department-reports/capacity${
        selectedPeriodId
          ? `?selectionPeriodId=${encodeURIComponent(selectedPeriodId)}`
          : ""
      }`
    );
  };

  const handleRefresh = () => {
    if (selectedPeriodId) {
      loadDepartmentDetail();
    } else {
      loadSelectionPeriods();
    }
  };

  const isLoading = loadingPeriods || loadingDetail;

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.heading}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBack}
          >
            <ArrowLeft size={16} />
            Back to capacity report
          </button>

          <span className={styles.eyebrow}>
            Scientific Director / Department Reports
          </span>

          <h1>Department Detail Report</h1>
          <p>
            View department information, leadership assignments,
            capacity, and allocation details.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw
            size={16}
            className={isLoading ? styles.spinning : ""}
          />
          Refresh
        </button>
      </header>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      <section className={styles.filterSection}>
        <div className={styles.filterHeading}>
          <h2>Selection Period</h2>
          <p>
            Choose a period to view the department's capacity and
            allocation information.
          </p>
        </div>

        <div className={styles.periodField}>
          <label htmlFor="departmentSelectionPeriod">
            Selection period
          </label>

          <select
            id="departmentSelectionPeriod"
            value={selectedPeriodId}
            onChange={handlePeriodChange}
            disabled={loadingPeriods || selectionPeriods.length === 0}
          >
            <option value="">
              {loadingPeriods
                ? "Loading selection periods..."
                : "Select selection period"}
            </option>

            {selectionPeriods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name} ({period.status})
              </option>
            ))}
          </select>
        </div>

        {selectedPeriod && (
          <div className={styles.periodMeta}>
            <span className={styles.periodType}>
              {selectedPeriod.type}
            </span>

            <span
              className={`${styles.periodStatus} ${
                styles[selectedPeriod.status?.toLowerCase()] || ""
              }`}
            >
              {selectedPeriod.status}
            </span>

            {selectedPeriod.academicYear?.name && (
              <span className={styles.academicYear}>
                Academic Year: {selectedPeriod.academicYear.name}
              </span>
            )}
          </div>
        )}
      </section>

      {loadingDetail && (
        <div className={styles.loadingState}>
          <RefreshCw size={22} className={styles.spinning} />
          <span>Loading department details...</span>
        </div>
      )}

      {!loadingPeriods &&
        !loadingDetail &&
        !error &&
        !selectedPeriodId && (
          <div className={styles.emptyState}>
            <CalendarDays size={32} />
            <h2>No selection period selected</h2>
            <p>
              Select a selection period to view department details.
            </p>
          </div>
        )}

      {!loadingDetail && !error && !detail && selectedPeriodId && (
        <div className={styles.emptyState}>
          <Building2 size={32} />
          <h2>Department information unavailable</h2>
          <p>
            No department detail information was returned for this
            selection period.
          </p>
        </div>
      )}

      {!loadingDetail && detail && (
        <>
          <section className={styles.departmentOverview}>
            <div className={styles.departmentIdentity}>
              <div className={styles.departmentIcon}>
                <Building2 size={27} />
              </div>

              <div>
                <span className={styles.departmentCode}>
                  {department.code || "Department"}
                </span>

                <h2>{department.name || "Unnamed Department"}</h2>

                <span
                  className={`${styles.departmentStatus} ${
                    department.isActive ? styles.active : styles.inactive
                  }`}
                >
                  {department.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div className={styles.locationDetails}>
              <div className={styles.locationItem}>
                <Building2 size={17} />
                <div>
                  <span>Campus</span>
                  <strong>{department.campus?.name || "—"}</strong>
                  {department.campus?.code && (
                    <small>{department.campus.code}</small>
                  )}
                </div>
              </div>

              <div className={styles.locationItem}>
                <School size={17} />
                <div>
                  <span>School</span>
                  <strong>{department.school?.name || "—"}</strong>
                  {department.school?.code && (
                    <small>{department.school.code}</small>
                  )}
                </div>
              </div>

              <div className={styles.locationItem}>
                <MapPin size={17} />
                <div>
                  <span>Campus Location</span>
                  <strong>{department.campus?.location || "—"}</strong>
                </div>
              </div>
            </div>
          </section>

          {capacity && (
            <section className={styles.capacitySection}>
              <div className={styles.sectionHeading}>
                <div>
                  <h2>Capacity and Allocation</h2>
                  <p>
                    Department capacity information for the selected
                    selection period.
                  </p>
                </div>
              </div>

              <div className={styles.metricsGrid}>
                <article className={styles.metricCard}>
                  <div className={styles.metricIcon}>
                    <Building2 size={20} />
                  </div>
                  <span>Approved Capacity</span>
                  <strong>
                    {formatNumber(capacity.approvedCapacity)}
                  </strong>
                </article>

                <article className={styles.metricCard}>
                  <div className={`${styles.metricIcon} ${styles.allocatedIcon}`}>
                    <Users size={20} />
                  </div>
                  <span>Allocated Students</span>
                  <strong>
                    {formatNumber(capacity.allocatedStudents)}
                  </strong>
                </article>

                <article className={styles.metricCard}>
                  <div className={`${styles.metricIcon} ${styles.remainingIcon}`}>
                    <Clock3 size={20} />
                  </div>
                  <span>Remaining Capacity</span>
                  <strong>
                    {formatNumber(capacity.remainingCapacity)}
                  </strong>
                </article>

                <article className={styles.metricCard}>
                  <div className={`${styles.metricIcon} ${styles.occupancyIcon}`}>
                    <Activity size={20} />
                  </div>
                  <span>Occupancy Rate</span>
                  <strong>
                    {formatPercentage(capacity.occupancyRate)}
                  </strong>
                </article>
              </div>

              <div className={styles.capacityProgress}>
                <div className={styles.progressHeading}>
                  <strong>Capacity Utilization</strong>
                  <span>
                    {formatPercentage(capacity.occupancyRate)}
                  </span>
                </div>

                <div className={styles.progressTrack}>
                  <div
                    className={`${styles.progressFill} ${getOccupancyClass(
                      capacity.occupancyRate
                    )}`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(capacity.occupancyRate ?? 0))
                      )}%`,
                    }}
                  />
                </div>

                <div className={styles.progressLegend}>
                  <span>
                    Allocated: {formatNumber(capacity.allocatedStudents)}
                  </span>
                  <span>
                    Remaining: {formatNumber(capacity.remainingCapacity)}
                  </span>
                </div>
              </div>

              {capacity.configuration && (
                <div className={styles.configurationDetails}>
                  <h3>Approved Configuration</h3>

                  <div className={styles.configurationGrid}>
                    <div>
                      <span>Configuration Status</span>
                      <strong>
                        {capacity.configuration.status || "—"}
                      </strong>
                    </div>

                    <div>
                      <span>Proposed Capacity</span>
                      <strong>
                        {formatNumber(
                          capacity.configuration.proposedCapacity
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Approved Capacity</span>
                      <strong>
                        {formatNumber(
                          capacity.configuration.approvedCapacity
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Female Quota</span>
                      <strong>
                        {formatPercentage(
                          capacity.configuration.femaleQuotaPercentage
                        )}
                      </strong>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {!capacity && (
            <div className={styles.noCapacityNotice}>
              <AlertCircle size={18} />
              <span>
                Capacity and allocation information is not available for
                this department in the selected period.
              </span>
            </div>
          )}

          {allocationSummary && (
            <section className={styles.allocationSummary}>
              <div>
                <span>Allocation Summary</span>
                <strong>
                  {formatNumber(
                    allocationSummary.allocatedStudents ??
                      allocationSummary.totalAllocations
                  )}
                </strong>
                <small>Allocated students</small>
              </div>
              <Users size={22} />
            </section>
          )}

          <section className={styles.headSection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>Department Head Assignments</h2>
                <p>
                  Current and historical leadership assignments returned
                  by the department report.
                </p>
              </div>

              <span className={styles.assignmentCount}>
                {headAssignments.length}{" "}
                {headAssignments.length === 1
                  ? "assignment"
                  : "assignments"}
              </span>
            </div>

            {headAssignments.length === 0 ? (
              <div className={styles.emptyAssignments}>
                <UserRound size={28} />
                <h3>No head assignments found</h3>
                <p>
                  There are no department-head assignments available
                  for this department.
                </p>
              </div>
            ) : (
              <div className={styles.assignmentList}>
                {headAssignments.map((assignment) => (
                  <article
                    className={styles.assignmentCard}
                    key={assignment.id}
                  >
                    <div className={styles.assignmentAvatar}>
                      <UserRound size={22} />
                    </div>

                    <div className={styles.assignmentMain}>
                      <div className={styles.assignmentTitle}>
                        <h3>
                          {assignment.user?.name || "Unknown user"}
                        </h3>

                        <span
                          className={`${styles.assignmentStatus} ${
                            assignment.status === "ACTIVE"
                              ? styles.active
                              : styles.inactive
                          }`}
                        >
                          {assignment.status || "Unknown"}
                        </span>
                      </div>

                      <div className={styles.assignmentMeta}>
                        <span>
                          <Mail size={14} />
                          {assignment.user?.email || "No email available"}
                        </span>

                        <span>
                          <CalendarDays size={14} />
                          {formatDate(assignment.startDate)}
                          {assignment.endDate
                            ? ` – ${formatDate(assignment.endDate)}`
                            : " – Present"}
                        </span>
                      </div>
                    </div>

                    <span className={styles.assignmentType}>
                      {assignment.assignmentType || "Assignment"}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
