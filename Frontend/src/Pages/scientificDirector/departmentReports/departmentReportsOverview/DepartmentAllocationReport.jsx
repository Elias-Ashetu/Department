
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from "lucide-react";

import {
  getDepartmentAllocationReport,
} from "../../../../services/scientificDirector/departmentReportService";

import {
  getSelectionPeriods,
} from "../../../../services/scientificDirector/selectionPeriodService";

import styles from "./DepartmentAllocationReport.module.css";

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

export default function DepartmentAllocationReport() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || ""
  );

  const [reportData, setReportData] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState("");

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

      const requestedId = searchParams.get("selectionPeriodId");

      const requestedPeriod = periods.find(
        (period) => period.id === requestedId
      );

      const defaultPeriod =
        requestedPeriod ||
        periods.find((period) =>
          ["CLOSED", "COMPLETED"].includes(period.status)
        ) ||
        periods[0];

      setSelectedPeriodId((currentId) => {
        if (
          currentId &&
          periods.some((period) => period.id === currentId)
        ) {
          return currentId;
        }

        return defaultPeriod?.id || "";
      });
    } catch (err) {
      setError(err.message || "Unable to load selection periods.");
    } finally {
      setLoadingPeriods(false);
    }
  }, [searchParams]);

  const loadReport = useCallback(async () => {
    if (!selectedPeriodId) {
      setReportData(null);
      return;
    }

    try {
      setLoadingReport(true);
      setError("");

      const response = await getDepartmentAllocationReport(
        selectedPeriodId
      );

      setReportData(getResponseData(response));

      setSearchParams(
        { selectionPeriodId: selectedPeriodId },
        { replace: true }
      );
    } catch (err) {
      setReportData(null);
      setError(
        err.message || "Unable to load the department allocation report."
      );
    } finally {
      setLoadingReport(false);
    }
  }, [selectedPeriodId, setSearchParams]);

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  useEffect(() => {
    if (!loadingPeriods && selectedPeriodId) {
      loadReport();
    }
  }, [loadingPeriods, selectedPeriodId, loadReport]);

  const report = reportData?.report || {};
  const departments = report.departments || [];
  const statusCounts = report.statusCounts || {};

  const filteredDepartments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return departments;

    return departments.filter((department) =>
      [
        department.code,
        department.name,
        department.campus?.name,
        department.school?.name,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [departments, searchTerm]);

  const selectedPeriod = selectionPeriods.find(
    (period) => period.id === selectedPeriodId
  );

  const handlePeriodChange = (event) => {
    setSelectedPeriodId(event.target.value);
    setSearchTerm("");
  };

  const handleRefresh = () => {
    if (selectedPeriodId) {
      loadReport();
    } else {
      loadSelectionPeriods();
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Department Reports</span>
          <h1>Department Allocation Report</h1>
          <p>
            Review student allocation results across departments
            for a published selection period.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loadingPeriods || loadingReport}
        >
          <RefreshCw
            size={16}
            className={
              loadingPeriods || loadingReport ? styles.spinning : ""
            }
          />
          Refresh
        </button>
      </header>

      <section className={styles.filterSection}>
        <div className={styles.periodField}>
          <label htmlFor="selectionPeriod">
            Selection period
          </label>

          <select
            id="selectionPeriod"
            value={selectedPeriodId}
            onChange={handlePeriodChange}
            disabled={loadingPeriods}
          >
            <option value="">
              {loadingPeriods
                ? "Loading selection periods..."
                : "Select a selection period"}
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
              {selectedPeriod.type || "SELECTION"}
            </span>

            <span className={styles.periodStatus}>
              {selectedPeriod.status}
            </span>
          </div>
        )}
      </section>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Retry loading report"
          >
            Retry
          </button>
        </div>
      )}

      {loadingReport ? (
        <div className={styles.loadingState}>
          <RefreshCw size={22} className={styles.spinning} />
          <span>Loading allocation report...</span>
        </div>
      ) : !selectedPeriodId ? (
        <div className={styles.emptyState}>
          <Building2 size={30} />
          <h2>Select a selection period</h2>
          <p>
            Choose a selection period to view its department allocation report.
          </p>
        </div>
      ) : reportData ? (
        <>
          <section className={styles.reportContext}>
            <div>
              <span className={styles.contextLabel}>Report period</span>
              <h2>
                {reportData.selectionPeriod?.name ||
                  selectedPeriod?.name ||
                  "Selection period"}
              </h2>
            </div>

            <div className={styles.versionInfo}>
              <span>Published version</span>
              <strong>
                {reportData.publishedVersion?.versionNumber
                  ? `Version ${reportData.publishedVersion.versionNumber}`
                  : "Not specified"}
              </strong>
              <small>
                {reportData.publishedVersion?.status || "Unknown status"}
              </small>
            </div>
          </section>

          <section className={styles.summaryGrid}>
            <article className={styles.summaryCard}>
              <div className={styles.summaryIcon}>
                <Users size={20} />
              </div>
              <div>
                <span>Total allocations</span>
                <strong>{formatNumber(report.totalAllocations)}</strong>
              </div>
            </article>

            <article className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.successIcon}`}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span>Allocated students</span>
                <strong>{formatNumber(report.totalAllocated)}</strong>
              </div>
            </article>

            <article className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.warningIcon}`}>
                <XCircle size={20} />
              </div>
              <div>
                <span>Unallocated students</span>
                <strong>{formatNumber(report.totalUnallocated)}</strong>
              </div>
            </article>

            <article className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.rateIcon}`}>
                <Activity size={20} />
              </div>
              <div>
                <span>Allocation rate</span>
                <strong>{formatPercentage(report.allocationRate)}</strong>
              </div>
            </article>
          </section>

          <section className={styles.statusSection}>
            <div className={styles.statusHeading}>
              <h2>Allocation status</h2>
              <span>
                {formatNumber(report.totalAllocations)} students
              </span>
            </div>

            <div className={styles.statusBar}>
              <div
                className={styles.allocatedBar}
                style={{
                  width: `${Math.min(
                    Math.max(Number(report.allocationRate) || 0, 0),
                    100
                  )}%`,
                }}
              />
            </div>

            <div className={styles.statusLegend}>
              <span>
                <i className={styles.allocatedDot} />
                Allocated: {formatNumber(statusCounts.ALLOCATED)}
              </span>

              <span>
                <i className={styles.unallocatedDot} />
                Unallocated: {formatNumber(statusCounts.UNALLOCATED)}
              </span>
            </div>
          </section>

          <section className={styles.departmentSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Department allocation details</h2>
                <p>
                  Student allocation distribution by department.
                </p>
              </div>

              <div className={styles.searchBox}>
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search departments..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
            </div>

            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>School</th>
                    <th>Campus</th>
                    <th>Department status</th>
                    <th className={styles.numericCell}>
                      Allocated students
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDepartments.map((department) => (
                    <tr key={department.id}>
                      <td>
                        <div className={styles.departmentName}>
                          <strong>{department.name}</strong>
                          <span>{department.code}</span>
                        </div>
                      </td>

                      <td>{department.school?.name || "—"}</td>
                      <td>{department.campus?.name || "—"}</td>

                      <td>
                        <span
                          className={
                            department.isActive
                              ? styles.activeStatus
                              : styles.inactiveStatus
                          }
                        >
                          {department.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className={styles.numericCell}>
                        <strong>
                          {formatNumber(department.allocatedStudents)}
                        </strong>
                      </td>
                    </tr>
                  ))}

                  {filteredDepartments.length === 0 && (
                    <tr>
                      <td colSpan="5" className={styles.noResults}>
                        {departments.length === 0
                          ? "No department allocation records were found."
                          : "No departments match your search."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              Showing {filteredDepartments.length} of{" "}
              {departments.length} departments
            </div>
          </section>
        </>
      ) : (
        <div className={styles.emptyState}>
          <AlertCircle size={30} />
          <h2>Allocation report unavailable</h2>
          <p>
            No allocation report data is currently available for
            the selected period.
          </p>
        </div>
      )}
    </main>
  );
}
