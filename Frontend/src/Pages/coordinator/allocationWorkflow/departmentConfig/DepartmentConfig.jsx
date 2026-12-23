
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  Filter,
  RefreshCw,
  Search,
  XCircle,
  AlertCircle,
  Users,
  ClipboardList,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowByPeriod,
} from "../../../../services/coordinator/allocationWorkflowService";

import styles from "./DepartmentConfig.module.css";

const STATUS_OPTIONS = [
  "ALL",
  "APPROVED",
  "PENDING_APPROVAL",
  "REJECTED",
  "DRAFT",
];

const formatStatus = (value) => {
  if (!value) return "Not available";

  return String(value)
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString();

const getStatusClass = (status) => {
  switch (String(status || "").toUpperCase()) {
    case "APPROVED":
      return styles.statusApproved;
    case "PENDING_APPROVAL":
      return styles.statusPending;
    case "REJECTED":
      return styles.statusRejected;
    case "DRAFT":
      return styles.statusDraft;
    default:
      return styles.statusNeutral;
  }
};

function StatusBadge({ status }) {
  return (
    <span className={`${styles.statusBadge} ${getStatusClass(status)}`}>
      {formatStatus(status)}
    </span>
  );
}

function SummaryCard({ icon: Icon, label, value, description, tone }) {
  return (
    <div className={styles.summaryCard}>
      <div className={`${styles.summaryIcon} ${styles[`tone${tone}`]}`}>
        <Icon size={19} />
      </div>

      <div className={styles.summaryContent}>
        <span>{label}</span>
        <strong>{formatNumber(value)}</strong>
        {description && <small>{description}</small>}
      </div>
    </div>
  );
}

export default function DepartmentConfig() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [periods, setPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || "",
  );

  const [workflow, setWorkflow] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingConfigurations, setLoadingConfigurations] = useState(false);
  const [error, setError] = useState("");

  const loadPeriods = useCallback(async () => {
    try {
      setLoadingPeriods(true);
      setError("");

      const data = await getAllocationWorkflowOverview();
      const availablePeriods = Array.isArray(data?.periods)
        ? data.periods
        : [];

      setPeriods(availablePeriods);

      const queryPeriodId = searchParams.get("selectionPeriodId");
      const matchingPeriod = availablePeriods.find(
        (item) => item.id === queryPeriodId,
      );

      const nextPeriodId = matchingPeriod
        ? matchingPeriod.id
        : availablePeriods[0]?.id || "";

      setSelectedPeriodId(nextPeriodId);

      if (nextPeriodId !== queryPeriodId) {
        const params = new URLSearchParams(searchParams);

        if (nextPeriodId) {
          params.set("selectionPeriodId", nextPeriodId);
        } else {
          params.delete("selectionPeriodId");
        }

        setSearchParams(params, { replace: true });
      }
    } catch (err) {
      setError(
        err?.message || "Unable to load selection periods.",
      );
    } finally {
      setLoadingPeriods(false);
    }
  }, [searchParams, setSearchParams]);

  const loadConfigurations = useCallback(async (periodId) => {
    if (!periodId) {
      setWorkflow(null);
      return;
    }

    try {
      setLoadingConfigurations(true);
      setError("");

      const data = await getAllocationWorkflowByPeriod(periodId);
      setWorkflow(data || null);
    } catch (err) {
      setWorkflow(null);
      setError(
        err?.message ||
          "Unable to load department configurations.",
      );
    } finally {
      setLoadingConfigurations(false);
    }
  }, []);

  useEffect(() => {
    loadPeriods();
  }, [loadPeriods]);

  useEffect(() => {
    if (selectedPeriodId) {
      loadConfigurations(selectedPeriodId);
    } else if (!loadingPeriods) {
      setWorkflow(null);
    }
  }, [selectedPeriodId, loadConfigurations, loadingPeriods]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);

    const params = new URLSearchParams(searchParams);

    if (periodId) {
      params.set("selectionPeriodId", periodId);
    } else {
      params.delete("selectionPeriodId");
    }

    setSearchParams(params);
  };

  const handleRefresh = () => {
    loadPeriods();

    if (selectedPeriodId) {
      loadConfigurations(selectedPeriodId);
    }
  };

  const period = workflow?.selectionPeriod || {};
  const departmentConfiguration =
    workflow?.departmentConfiguration || {};

  const departments = Array.isArray(departmentConfiguration.departments)
    ? departmentConfiguration.departments
    : [];

  const filteredDepartments = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return departments.filter((item) => {
      const department = item.department || {};
      const school = department.school || {};

      const matchesSearch =
        !normalizedSearch ||
        String(department.name || "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(department.code || "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(school.name || "")
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        String(item.status || "").toUpperCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [departments, searchTerm, statusFilter]);

  const summary = {
    total: departmentConfiguration.total ?? departments.length,
    approved: departmentConfiguration.approved ?? 0,
    pendingApproval: departmentConfiguration.pendingApproval ?? 0,
    rejected: departmentConfiguration.rejected ?? 0,
    draft: departmentConfiguration.draft ?? 0,
    proposedCapacity:
      departmentConfiguration.totalProposedCapacity ??
      departments.reduce(
        (total, item) => total + Number(item.proposedCapacity || 0),
        0,
      ),
    approvedCapacity:
      departmentConfiguration.totalApprovedCapacity ??
      departments.reduce(
        (total, item) => total + Number(item.approvedCapacity || 0),
        0,
      ),
  };

  const hasActiveFilters = searchTerm.trim() || statusFilter !== "ALL";

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
  };

  if (loadingPeriods && periods.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.stateContainer}>
          <RefreshCw size={27} className={styles.spinning} />
          <h3>Loading department configurations</h3>
          <p>Retrieving selection periods...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <Link
            to={`/coordinator/allocation-workflow${
              selectedPeriodId
                ? `?selectionPeriodId=${selectedPeriodId}`
                : ""
            }`}
            className={styles.backLink}
          >
            <ArrowLeft size={16} />
            Back to Allocation Workflow
          </Link>

          <div className={styles.titleRow}>
            <div className={styles.titleIcon}>
              <Building2 size={23} />
            </div>

            <div>
              <h1>Department Configurations</h1>
              <p>
                Review department capacity proposals, approved capacities,
                female quotas, and configuration statuses.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loadingPeriods || loadingConfigurations}
        >
          <RefreshCw
            size={16}
            className={
              loadingPeriods || loadingConfigurations
                ? styles.spinning
                : ""
            }
          />
          Refresh
        </button>
      </header>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={handleRefresh}>
            Try again
          </button>
        </div>
      )}

      <section className={styles.periodBar}>
        <div>
          <label htmlFor="department-selection-period">
            Selection period
          </label>
          <select
            id="department-selection-period"
            value={selectedPeriodId}
            onChange={handlePeriodChange}
            disabled={periods.length === 0}
          >
            {periods.length === 0 && (
              <option value="">No selection periods available</option>
            )}

            {periods.map((item) => (
              <option key={item.id} value={item.id}>
                {typeof item.name === "object"
                  ? item.name?.name || "Unnamed selection period"
                  : item.name}
              </option>
            ))}
          </select>
        </div>

        {workflow && (
          <div className={styles.periodInformation}>
            <span>{period.name || "Selection Period"}</span>
            <StatusBadge status={period.status} />
          </div>
        )}
      </section>

      {loadingConfigurations ? (
        <div className={styles.loadingPanel}>
          <RefreshCw size={22} className={styles.spinning} />
          <span>Loading department configuration records...</span>
        </div>
      ) : !selectedPeriodId ? (
        <div className={styles.emptyState}>
          <Building2 size={32} />
          <h3>No selection period available</h3>
          <p>
            There are no selection periods available to display department
            configurations.
          </p>
        </div>
      ) : workflow ? (
        <>
          <section className={styles.summaryGrid}>
            <SummaryCard
              icon={ClipboardList}
              label="Total Configurations"
              value={summary.total}
              description="Department configuration records"
              tone="blue"
            />

            <SummaryCard
              icon={CheckCircle2}
              label="Approved"
              value={summary.approved}
              description="Approved configurations"
              tone="green"
            />

            <SummaryCard
              icon={Clock3}
              label="Pending Approval"
              value={summary.pendingApproval}
              description="Awaiting Dean review"
              tone="orange"
            />

            <SummaryCard
              icon={XCircle}
              label="Rejected"
              value={summary.rejected}
              description="Rejected configurations"
              tone="red"
            />

            <SummaryCard
              icon={Building2}
              label="Draft"
              value={summary.draft}
              description="Not yet submitted"
              tone="purple"
            />

            <SummaryCard
              icon={Users}
              label="Proposed Capacity"
              value={summary.proposedCapacity}
              description="Total proposed student places"
              tone="teal"
            />

            <SummaryCard
              icon={CheckCircle2}
              label="Approved Capacity"
              value={summary.approvedCapacity}
              description="Total approved student places"
              tone="green"
            />
          </section>

          <section className={styles.tableSection}>
            <div className={styles.tableHeader}>
              <div>
                <h2>Department Configuration Records</h2>
                <p>
                  Showing {filteredDepartments.length} of {departments.length}{" "}
                  departments.
                </p>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              )}
            </div>

            <div className={styles.filters}>
              <div className={styles.searchBox}>
                <Search size={17} />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search department, code, or school..."
                  aria-label="Search departments"
                />
              </div>

              <div className={styles.statusFilter}>
                <Filter size={16} />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by configuration status"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status === "ALL"
                        ? "All statuses"
                        : formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {departments.length === 0 ? (
              <div className={styles.emptyState}>
                <Building2 size={30} />
                <h3>No department configurations</h3>
                <p>
                  No department configuration records were found for this
                  selection period.
                </p>
              </div>
            ) : filteredDepartments.length === 0 ? (
              <div className={styles.emptyState}>
                <Search size={30} />
                <h3>No matching departments</h3>
                <p>
                  Try changing your search term or configuration status filter.
                </p>
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>School</th>
                      <th>Proposed Capacity</th>
                      <th>Approved Capacity</th>
                      <th>Female Quota</th>
                      <th>Department Status</th>
                      <th>Configuration Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDepartments.map((item) => {
                      const department = item.department || {};
                      const school = department.school || {};
                      const isActive = department.isActive === true;

                      return (
                        <tr key={item.id}>
                          <td>
                            <div className={styles.departmentCell}>
                              <strong>
                                {department.name || "Unnamed department"}
                              </strong>
                              <span>{department.code || "No code"}</span>
                            </div>
                          </td>

                          <td>
                            <span className={styles.schoolName}>
                              {school.name || "Not assigned"}
                            </span>
                          </td>

                          <td>
                            <strong className={styles.capacityValue}>
                              {formatNumber(item.proposedCapacity)}
                            </strong>
                          </td>

                          <td>
                            <strong className={styles.capacityValue}>
                              {item.approvedCapacity === null ||
                              item.approvedCapacity === undefined
                                ? "—"
                                : formatNumber(item.approvedCapacity)}
                            </strong>
                          </td>

                          <td>
                            {item.femaleQuotaPercentage !== null &&
                            item.femaleQuotaPercentage !== undefined
                              ? `${item.femaleQuotaPercentage}%`
                              : "—"}
                          </td>

                          <td>
                            <span
                              className={`${styles.activeBadge} ${
                                isActive
                                  ? styles.departmentActive
                                  : styles.departmentInactive
                              }`}
                            >
                              <span />
                              {isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td>
                            <StatusBadge status={item.status} />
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
      ) : (
        <div className={styles.emptyState}>
          <AlertCircle size={30} />
          <h3>Configuration information unavailable</h3>
          <p>
            Department configuration details could not be retrieved for this
            selection period.
          </p>
          <button
            type="button"
            onClick={() => loadConfigurations(selectedPeriodId)}
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
