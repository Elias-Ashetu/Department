
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  RefreshCw,
  SlidersHorizontal,
  Plus,
  Eye,
  FileText,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Settings2,
  ChevronRight,
} from "lucide-react";

import {
  getSelectionPeriods,
} from "../../../services/scientificDirector/selectionPeriodService";

import {
  getScoringConfigBySelectionPeriod,
} from "../../../services/scientificDirector/allocationScoringConfigService";

import styles from "./ScoringConfiguration.module.css";

const getPeriods = (response) => {
  const payload = response?.data ?? response;

  if (Array.isArray(payload)) return payload;

  return (
    payload?.selectionPeriods ||
    payload?.periods ||
    payload?.items ||
    payload?.results ||
    payload?.data ||
    []
  );
};

const getErrorStatus = (error) => error?.status || error?.response?.status;

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getPeriodName = (period) =>
  period?.name ||
  period?.selectionPeriodName ||
  period?.title ||
  "Unnamed Selection Period";

const getAcademicYear = (period) =>
  period?.academicYear?.name ||
  period?.academicYear?.year ||
  period?.academicYearName ||
  period?.academicYear ||
  "—";

const getPeriodStatus = (period) =>
  period?.status || "UNKNOWN";

const statusClass = (status) => {
  const normalized = status?.toLowerCase();

  if (normalized === "open" || normalized === "completed") {
    return "success";
  }

  if (normalized === "closed" || normalized === "upcoming") {
    return "info";
  }

  if (normalized === "draft") {
    return "warning";
  }

  if (normalized === "cancelled") {
    return "danger";
  }

  return "neutral";
};

const ScoringConfiguration = () => {
  const navigate = useNavigate();

  const [periods, setPeriods] = useState([]);
  const [configurations, setConfigurations] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getSelectionPeriods();
      const selectionPeriods = getPeriods(response);

      setPeriods(selectionPeriods);

      const configurationResults = await Promise.all(
        selectionPeriods.map(async (period) => {
          const periodId = period.id || period.selectionPeriodId;

          if (!periodId) {
            return [null, { status: "ERROR" }];
          }

          try {
            const config = await getScoringConfigBySelectionPeriod(
              periodId
            );

            return [
              periodId,
              {
                status: "CONFIGURED",
                data: config,
              },
            ];
          } catch (err) {
            if (getErrorStatus(err) === 404) {
              return [
                periodId,
                {
                  status: "NOT_CONFIGURED",
                  data: null,
                },
              ];
            }

            return [
              periodId,
              {
                status: "ERROR",
                data: null,
                message: err.message,
              },
            ];
          }
        })
      );

      const configurationMap = {};

      configurationResults.forEach(([periodId, result]) => {
        if (periodId) {
          configurationMap[periodId] = result;
        }
      });

      setConfigurations(configurationMap);
    } catch (err) {
      setError(
        err.message || "Unable to load selection periods."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredPeriods = useMemo(() => {
    return periods.filter((period) => {
      const periodId = period.id || period.selectionPeriodId;
      const configStatus =
        configurations[periodId]?.status || "LOADING";

      const searchValue = [
        getPeriodName(period),
        getAcademicYear(period),
        period.type,
        period.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchValue.includes(
        searchTerm.toLowerCase().trim()
      );

      const matchesStatus =
        statusFilter === "ALL" ||
        configStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [periods, configurations, searchTerm, statusFilter]);

  const statistics = useMemo(() => {
    const configured = Object.values(configurations).filter(
      (item) => item.status === "CONFIGURED"
    ).length;

    const notConfigured = Object.values(configurations).filter(
      (item) => item.status === "NOT_CONFIGURED"
    ).length;

    return {
      total: periods.length,
      configured,
      notConfigured,
    };
  }, [periods, configurations]);

  const handleCreate = (periodId) => {
    navigate(
      `/scientific-director/scoring-configurations/create?selectionPeriodId=${encodeURIComponent(periodId)}`
    );
  };

  const handleView = (periodId) => {
    navigate(
      `/scientific-director/scoring-configurations/${periodId}`
    );
  };

  const handleSummary = (periodId) => {
    navigate(
      `/scientific-director/scoring-configurations/${periodId}/summary`
    );
  };

  const renderConfigurationStatus = (periodId) => {
    const status = configurations[periodId]?.status;

    if (status === "CONFIGURED") {
      return (
        <span className={`${styles.status} ${styles.success}`}>
          <CheckCircle2 size={14} />
          Configured
        </span>
      );
    }

    if (status === "NOT_CONFIGURED") {
      return (
        <span className={`${styles.status} ${styles.warning}`}>
          <AlertCircle size={14} />
          Not Configured
        </span>
      );
    }

    if (status === "ERROR") {
      return (
        <span className={`${styles.status} ${styles.danger}`}>
          <AlertCircle size={14} />
          Check Failed
        </span>
      );
    }

    return (
      <span className={`${styles.status} ${styles.neutral}`}>
        Checking...
      </span>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.breadcrumb}>
            Scientific Director
            <ChevronRight size={14} />
            Scoring Configuration
          </div>

          <h1>Scoring Configurations</h1>

          <p>
            Manage allocation scoring policies for university
            selection periods.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => loadData(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          Refresh
        </button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <CalendarDays size={20} />
          </div>
          <div>
            <span>Total Selection Periods</span>
            <strong>{statistics.total}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Configured</span>
            <strong>{statistics.configured}</strong>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orangeIcon}`}>
            <AlertCircle size={20} />
          </div>
          <div>
            <span>Not Configured</span>
            <strong>{statistics.notConfigured}</strong>
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.contentHeader}>
          <div>
            <h2>Selection Periods</h2>
            <p>
              Select a period to manage its scoring configuration.
            </p>
          </div>

          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <Search size={17} />
              <input
                type="search"
                placeholder="Search selection periods..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filter configuration status"
            >
              <option value="ALL">All Configurations</option>
              <option value="CONFIGURED">Configured</option>
              <option value="NOT_CONFIGURED">Not Configured</option>
              <option value="ERROR">Check Failed</option>
            </select>
          </div>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            <AlertCircle size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => loadData()}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className={styles.loadingState}>
            <RefreshCw className={styles.spinning} size={26} />
            <p>Loading selection periods...</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Selection Period</th>
                  <th>Academic Year</th>
                  <th>Type</th>
                  <th>Period Status</th>
                  <th>Configuration</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPeriods.map((period) => {
                  const periodId =
                    period.id || period.selectionPeriodId;

                  const configStatus =
                    configurations[periodId]?.status;

                  return (
                    <tr key={periodId}>
                      <td>
                        <div className={styles.periodName}>
                          <div className={styles.periodIcon}>
                            <Settings2 size={17} />
                          </div>

                          <div>
                            <strong>{getPeriodName(period)}</strong>
                            <span>
                              {formatDate(period.startDate)} –{" "}
                              {formatDate(period.endDate)}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>{getAcademicYear(period)}</td>

                      <td>
                        <span className={styles.typeBadge}>
                          {period.type || "—"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`${styles.status} ${
                            styles[statusClass(getPeriodStatus(period))]
                          }`}
                        >
                          {getPeriodStatus(period).replaceAll("_", " ")}
                        </span>
                      </td>

                      <td>
                        {renderConfigurationStatus(periodId)}
                      </td>

                      <td>
                        <div className={styles.actions}>
                          {configStatus === "CONFIGURED" ? (
                            <>
                              <button
                                type="button"
                                className={styles.iconButton}
                                title="View configuration details"
                                onClick={() =>
                                  handleView(periodId)
                                }
                              >
                                <Eye size={17} />
                              </button>

                              <button
                                type="button"
                                className={styles.iconButton}
                                title="View configuration summary"
                                onClick={() =>
                                  handleSummary(periodId)
                                }
                              >
                                <FileText size={17} />
                              </button>
                            </>
                          ) : configStatus === "NOT_CONFIGURED" ? (
                            <button
                              type="button"
                              className={styles.createButton}
                              onClick={() =>
                                handleCreate(periodId)
                              }
                            >
                              <Plus size={15} />
                              Create
                            </button>
                          ) : (
                            <span className={styles.actionPlaceholder}>
                              —
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredPeriods.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className={styles.emptyState}>
                        <SlidersHorizontal size={30} />
                        <strong>No selection periods found</strong>
                        <p>
                          {periods.length === 0
                            ? "There are no selection periods available."
                            : "Try changing your search or filter."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.tableFooter}>
          Showing {filteredPeriods.length} of {periods.length} selection
          periods
        </div>
      </div>
    </div>
  );
};

export default ScoringConfiguration;
