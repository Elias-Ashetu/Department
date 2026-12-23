
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

import {
  getDepartmentCapacityReport,
} from "../../../../services/scientificDirector/departmentReportService";

import {
  getSelectionPeriods,
} from "../../../../services/scientificDirector/selectionPeriodService";

import styles from "./DepartmentCapacityReport.module.css";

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
  Number(value || 0).toLocaleString();

const formatPercentage = (value) =>
  `${Number(value || 0).toFixed(1)}%`;

const getOccupancyClass = (rate) => {
  const value = Number(rate || 0);

  if (value >= 100) return styles.full;
  if (value >= 80) return styles.high;
  if (value >= 50) return styles.medium;

  return styles.low;
};

export default function DepartmentCapacityReport() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedPeriodId = searchParams.get("selectionPeriodId") || "";

  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    requestedPeriodId
  );

  const [report, setReport] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);

  const [error, setError] = useState("");

  const selectedPeriod = selectionPeriods.find(
    (period) => period.id === selectedPeriodId
  );

  const summary = report?.summary || {};

  const departments = useMemo(
    () => report?.departments || [],
    [report]
  );

  const filteredDepartments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return departments;

    return departments.filter((department) => {
      return (
        department.name?.toLowerCase().includes(query) ||
        department.code?.toLowerCase().includes(query) ||
        department.campus?.name?.toLowerCase().includes(query) ||
        department.school?.name?.toLowerCase().includes(query)
      );
    });
  }, [departments, searchTerm]);

  const loadSelectionPeriods = useCallback(async () => {
    try {
      setLoadingPeriods(true);
      setError("");

      const response = await getSelectionPeriods({
        page: 1,
        limit: 100,
      });

      const periods = getSelectionPeriodList(response);

      setSelectionPeriods(periods);

      const requestedPeriodExists = periods.some(
        (period) => period.id === requestedPeriodId
      );

      if (requestedPeriodExists) {
        setSelectedPeriodId(requestedPeriodId);
      } else {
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
      }
    } catch (err) {
      setError(
        err.message || "Unable to load selection periods."
      );
    } finally {
      setLoadingPeriods(false);
    }
  }, [requestedPeriodId, setSearchParams]);

  const loadReport = useCallback(async () => {
    if (!selectedPeriodId) {
      setReport(null);
      return;
    }

    try {
      setLoadingReport(true);
      setError("");

      const response = await getDepartmentCapacityReport(
        selectedPeriodId
      );

      const data = getResponseData(response);

      setReport(data);
    } catch (err) {
      setReport(null);
      setError(
        err.message || "Unable to load department capacity report."
      );
    } finally {
      setLoadingReport(false);
    }
  }, [selectedPeriodId]);

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);
    setSearchParams(
      periodId ? { selectionPeriodId: periodId } : {},
      { replace: true }
    );
  };

  const handleDepartmentClick = (departmentId) => {
    if (!departmentId || !selectedPeriodId) return;

    navigate(
      `/scientific-director/department-reports/department/${departmentId}?selectionPeriodId=${encodeURIComponent(
        selectedPeriodId
      )}`
    );
  };

  const handleDepartmentRowKeyDown = (event, departmentId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleDepartmentClick(departmentId);
    }
  };

  const handleRefresh = async () => {
    if (selectedPeriodId) {
      await loadReport();
    } else {
      await loadSelectionPeriods();
    }
  };

  const isLoading = loadingPeriods || loadingReport;

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.heading}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() =>
              navigate("/scientific-director/department-reports")
            }
          >
            <ArrowLeft size={16} />
            Back to reports
          </button>

          <span className={styles.eyebrow}>
            Scientific Director / Department Reports
          </span>

          <h1>Department Capacity Report</h1>

          <p>
            Review approved department capacities, allocated students,
            remaining seats, and occupancy across the university.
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
            Choose the selection period whose capacity report you want
            to review.
          </p>
        </div>

        <div className={styles.periodField}>
          <label htmlFor="capacitySelectionPeriod">
            Selection period
          </label>

          <select
            id="capacitySelectionPeriod"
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

      {!selectedPeriodId && !loadingPeriods && (
        <div className={styles.emptyState}>
          <Building2 size={32} />
          <h2>No selection period available</h2>
          <p>
            Select a selection period to view its department capacity
            report.
          </p>
        </div>
      )}

      {selectedPeriodId && (
        <>
          {report?.publishedVersion && (
            <section className={styles.reportContext}>
              <div>
                <span className={styles.contextLabel}>
                  Published allocation version
                </span>
                <strong>
                  Version {report.publishedVersion.versionNumber}
                </strong>
              </div>

              <span className={styles.publishedStatus}>
                <CheckCircle2 size={15} />
                {report.publishedVersion.status}
              </span>
            </section>
          )}

          <section className={styles.summarySection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>Capacity Summary</h2>
                <p>
                  Overall approved capacity and utilization for this
                  selection period.
                </p>
              </div>
            </div>

            <div className={styles.summaryGrid}>
              <article className={styles.summaryCard}>
                <div className={styles.summaryIcon}>
                  <Building2 size={21} />
                </div>
                <div className={styles.summaryContent}>
                  <span>Total Departments</span>
                  <strong>
                    {isLoading
                      ? "—"
                      : formatNumber(summary.totalDepartments)}
                  </strong>
                </div>
              </article>

              <article className={styles.summaryCard}>
                <div className={`${styles.summaryIcon} ${styles.capacityIcon}`}>
                  <CheckCircle2 size={21} />
                </div>
                <div className={styles.summaryContent}>
                  <span>Approved Capacity</span>
                  <strong>
                    {isLoading
                      ? "—"
                      : formatNumber(summary.totalApprovedCapacity)}
                  </strong>
                  <small>
                    {formatNumber(
                      summary.departmentsWithApprovedCapacity
                    )}{" "}
                    departments approved
                  </small>
                </div>
              </article>

              <article className={styles.summaryCard}>
                <div className={`${styles.summaryIcon} ${styles.allocatedIcon}`}>
                  <Users size={21} />
                </div>
                <div className={styles.summaryContent}>
                  <span>Allocated Students</span>
                  <strong>
                    {isLoading
                      ? "—"
                      : formatNumber(summary.totalAllocated)}
                  </strong>
                </div>
              </article>

              <article className={styles.summaryCard}>
                <div className={`${styles.summaryIcon} ${styles.remainingIcon}`}>
                  <Clock3 size={21} />
                </div>
                <div className={styles.summaryContent}>
                  <span>Remaining Capacity</span>
                  <strong>
                    {isLoading
                      ? "—"
                      : formatNumber(summary.totalRemainingCapacity)}
                  </strong>
                </div>
              </article>
            </div>
          </section>

          <section className={styles.occupancySection}>
            <div className={styles.occupancyHeader}>
              <div>
                <h2>Overall Capacity Occupancy</h2>
                <p>
                  Percentage of approved seats occupied by allocated
                  students.
                </p>
              </div>

              <strong className={styles.occupancyValue}>
                {isLoading
                  ? "—"
                  : formatPercentage(summary.overallOccupancyRate)}
              </strong>
            </div>

            <div className={styles.progressTrack}>
              <div
                className={`${styles.progressFill} ${
                  getOccupancyClass(summary.overallOccupancyRate)
                }`}
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      Number(summary.overallOccupancyRate || 0)
                    )
                  )}%`,
                }}
              />
            </div>

            <div className={styles.progressLegend}>
              <span>
                <span className={styles.allocatedDot} />
                Allocated: {formatNumber(summary.totalAllocated)}
              </span>
              <span>
                <span className={styles.remainingDot} />
                Remaining: {formatNumber(summary.totalRemainingCapacity)}
              </span>
            </div>
          </section>

          <section className={styles.departmentSection}>
            <div className={styles.sectionHeading}>
              <div>
                <h2>Department Capacity Details</h2>
                <p>
                  Click anywhere on a department row to view its complete
                  capacity and allocation details.
                </p>
              </div>

              <span className={styles.departmentCount}>
                {formatNumber(filteredDepartments.length)} departments
              </span>
            </div>

            <div className={styles.tableToolbar}>
              <div className={styles.searchBox}>
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search department, code, campus or school..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
            </div>

            {loadingReport ? (
              <div className={styles.loadingState}>
                <RefreshCw size={22} className={styles.spinning} />
                <span>Loading capacity report...</span>
              </div>
            ) : filteredDepartments.length === 0 ? (
              <div className={styles.emptyTable}>
                <Building2 size={28} />
                <h3>No departments found</h3>
                <p>
                  {searchTerm
                    ? "Try changing your search keyword."
                    : "There are no department capacity records for this selection period."}
                </p>
              </div>
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Campus</th>
                      <th>School</th>
                      <th className={styles.numericCell}>
                        Approved Capacity
                      </th>
                      <th className={styles.numericCell}>
                        Allocated
                      </th>
                      <th className={styles.numericCell}>
                        Remaining
                      </th>
                      <th>Occupancy</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDepartments.map((department) => {
                      const capacity = Number(
                        department.approvedCapacity ?? 0
                      );

                      const allocated = Number(
                        department.allocatedStudents ?? 0
                      );

                      const remaining = Number(
                        department.remainingCapacity ?? 0
                      );

                      const occupancy = Number(
                        department.occupancyRate ?? 0
                      );

                      return (
                        <tr
                          key={department.id}
                          className={styles.clickableRow}
                          onClick={() =>
                            handleDepartmentClick(department.id)
                          }
                          onKeyDown={(event) =>
                            handleDepartmentRowKeyDown(
                              event,
                              department.id
                            )
                          }
                          tabIndex={0}
                          role="link"
                          aria-label={`View details for ${department.name || "department"}`}
                          title={`View ${department.name || "department"} details`}
                        >
                          <td>
                            <div className={styles.departmentName}>
                              <strong>{department.name || "—"}</strong>
                              <span>{department.code || "—"}</span>
                            </div>
                          </td>

                          <td>
                            {department.campus?.name || "—"}
                          </td>

                          <td>
                            {department.school?.name || "—"}
                          </td>

                          <td className={styles.numericCell}>
                            {formatNumber(capacity)}
                          </td>

                          <td className={styles.numericCell}>
                            {formatNumber(allocated)}
                          </td>

                          <td className={styles.numericCell}>
                            {formatNumber(remaining)}
                          </td>

                          <td>
                            <div className={styles.tableOccupancy}>
                              <div className={styles.miniProgressTrack}>
                                <div
                                  className={`${styles.miniProgressFill} ${getOccupancyClass(
                                    occupancy
                                  )}`}
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(0, occupancy)
                                    )}%`,
                                  }}
                                />
                              </div>
                              <span>{formatPercentage(occupancy)}</span>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`${styles.departmentStatus} ${
                                department.isActive
                                  ? styles.active
                                  : styles.inactive
                              }`}
                            >
                              {department.isActive
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
