
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Eye,
  Settings2,
  Scale,
  GraduationCap,
  ListOrdered,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Layers3,
} from "lucide-react";

import { getSelectionPeriods } from "../../../../services/scientificDirector/selectionPeriodService";
import {
  getScoringConfigBySelectionPeriod,
} from "../../../../services/scientificDirector/allocationScoringConfigService";

import styles from "./ScoringConfigSummary.module.css";

const extractPeriods = (response) => {
  const payload = response?.data?.data ?? response?.data ?? response;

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

const extractConfig = (response) => {
  const payload = response?.data ?? response;

  return payload?.data ?? payload?.configuration ?? payload;
};

const formatValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "—";
  }

  return value;
};

const getPeriodName = (period) =>
  period?.name || period?.title || "Selection Period";

const ScoringConfigSummary = () => {
  const navigate = useNavigate();
  const { selectionPeriodId } = useParams();

  const [periods, setPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState(
    selectionPeriodId || ""
  );
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [configuration, setConfiguration] = useState(null);

  const [periodsLoading, setPeriodsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadPeriods = useCallback(async () => {
    setPeriodsLoading(true);

    try {
      const response = await getSelectionPeriods();
      const result = extractPeriods(response);

      setPeriods(result);

      if (selectionPeriodId) {
        const period = result.find(
          (item) => item.id === selectionPeriodId
        );

        if (period) setSelectedPeriod(period);
      }
    } catch (err) {
      setError(err.message || "Unable to load selection periods.");
    } finally {
      setPeriodsLoading(false);
    }
  }, [selectionPeriodId]);

  const loadConfiguration = useCallback(
    async (periodId = selectedPeriodId) => {
      if (!periodId) {
        setConfiguration(null);
        setSelectedPeriod(null);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response =
          await getScoringConfigBySelectionPeriod(periodId);

        const config = extractConfig(response);

        setConfiguration(config);

        const period =
          periods.find((item) => item.id === periodId) ||
          config?.selectionPeriod ||
          null;

        setSelectedPeriod(period);
      } catch (err) {
        setConfiguration(null);

        setError(
          err.status === 404
            ? "No scoring configuration has been created for this selection period."
            : err.message || "Unable to load scoring configuration."
        );
      } finally {
        setLoading(false);
      }
    },
    [periods, selectedPeriodId]
  );

  useEffect(() => {
    loadPeriods();
  }, [loadPeriods]);

  useEffect(() => {
    if (selectionPeriodId) {
      setSelectedPeriodId(selectionPeriodId);
      loadConfiguration(selectionPeriodId);
    }
  }, [selectionPeriodId, loadConfiguration]);

  const preferenceScores = useMemo(
    () => configuration?.preferenceScores || [],
    [configuration]
  );

  const additionalRules = useMemo(
    () => configuration?.additionalRules || [],
    [configuration]
  );

  const enabledRules = additionalRules.filter(
    (rule) => rule.isEnabled
  ).length;

  const disabledRules = additionalRules.length - enabledRules;

  const gpaWeight = Number(configuration?.gpaWeight ?? 0);
  const preferenceWeight = Number(
    configuration?.preferenceWeight ?? 0
  );

  const totalWeight = gpaWeight + preferenceWeight;
  const weightsValid = totalWeight === 100;

  const isReady =
    configuration &&
    weightsValid &&
    preferenceScores.length > 0;

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);
    setConfiguration(null);
    setError("");

    const period = periods.find((item) => item.id === periodId);
    setSelectedPeriod(period || null);

    if (periodId) {
      loadConfiguration(periodId);
    }
  };

  const handleRefresh = () => {
    if (selectedPeriodId) {
      loadConfiguration(selectedPeriodId);
    } else {
      loadPeriods();
    }
  };

  const handleViewDetails = () => {
    if (selectedPeriodId && configuration) {
      navigate(
        `/scientific-director/scoring-configurations/${selectedPeriodId}`
      );
    }
  };

  const academicYear =
    selectedPeriod?.academicYear?.name ||
    selectedPeriod?.academicYear ||
    "—";

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.breadcrumb}>
            <span>Scientific Director</span>
            <span className={styles.breadcrumbSeparator}>/</span>
            <span>Scoring Configuration</span>
            <span className={styles.breadcrumbSeparator}>/</span>
            <strong>Summary</strong>
          </div>

          <h1>Scoring Configuration Summary</h1>
          <p>
            Review the allocation scoring settings and configuration
            readiness for a selection period.
          </p>
        </div>
      </div>

      <div className={styles.topActions}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() =>
            navigate("/scientific-director/scoring-configurations")
          }
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleRefresh}
          disabled={loading || periodsLoading}
        >
          <RefreshCw
            size={16}
            className={loading ? styles.spinning : ""}
          />
          Refresh
        </button>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleViewDetails}
          disabled={!configuration || loading}
        >
          <Eye size={16} />
          View Details
        </button>
      </div>

      <section className={styles.mainPanel}>
        <div className={styles.panelHeading}>
          <div className={styles.panelIcon}>
            <Settings2 size={20} />
          </div>

          <div>
            <h2>Configuration Overview</h2>
            <p>
              Select a period to view its scoring configuration summary.
            </p>
          </div>
        </div>

        <div className={styles.selectorArea}>
          <label htmlFor="selectionPeriod" className={styles.label}>
            Selection Period
          </label>

          <select
            id="selectionPeriod"
            className={styles.select}
            value={selectedPeriodId}
            onChange={handlePeriodChange}
            disabled={periodsLoading}
          >
            <option value="">
              {periodsLoading
                ? "Loading selection periods..."
                : "Select a selection period"}
            </option>

            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {getPeriodName(period)}
                {period.academicYear?.name
                  ? ` (${period.academicYear.name})`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        {loading && (
          <div className={styles.loading}>
            <span className={styles.spinner} />
            <p>Loading scoring configuration...</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.error}>
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && !selectedPeriodId && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <Layers3 size={25} />
            </div>
            <h3>No selection period selected</h3>
            <p>
              Choose a selection period above to view its scoring
              configuration summary.
            </p>
          </div>
        )}

        {!loading && !error && configuration && (
          <>
            <div className={styles.sectionDivider} />

            <div className={styles.periodHeading}>
              <div>
                <span className={styles.eyebrow}>
                  SELECTED SELECTION PERIOD
                </span>
                <h3>{getPeriodName(selectedPeriod || configuration.selectionPeriod)}</h3>
                <p>
                  Academic Year: {academicYear}
                </p>
              </div>

              <span className={styles.periodStatus}>
                {selectedPeriod?.status ||
                  configuration.selectionPeriod?.status ||
                  "—"}
              </span>
            </div>

            <div className={styles.summaryGrid}>
              <div className={styles.summaryCard}>
                <div className={styles.cardTop}>
                  <div className={styles.cardIcon}>
                    <GraduationCap size={19} />
                  </div>
                  <span>GPA Weight</span>
                </div>

                <div className={styles.cardValue}>
                  {formatValue(configuration.gpaWeight)}
                  <small>%</small>
                </div>

                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${Math.min(Math.max(gpaWeight, 0), 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.cardTop}>
                  <div className={styles.cardIcon}>
                    <ListOrdered size={19} />
                  </div>
                  <span>Preference Weight</span>
                </div>

                <div className={styles.cardValue}>
                  {formatValue(configuration.preferenceWeight)}
                  <small>%</small>
                </div>

                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${Math.min(
                        Math.max(preferenceWeight, 0),
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.cardTop}>
                  <div className={styles.cardIcon}>
                    <Scale size={19} />
                  </div>
                  <span>Maximum GPA</span>
                </div>

                <div className={styles.cardValue}>
                  {formatValue(configuration.maxGpaValue)}
                </div>

                <p className={styles.cardDescription}>
                  Maximum GPA considered in scoring
                </p>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.cardTop}>
                  <div className={styles.cardIcon}>
                    <CalendarDays size={19} />
                  </div>
                  <span>Weight Total</span>
                </div>

                <div className={styles.cardValue}>
                  {totalWeight}
                  <small>%</small>
                </div>

                <p className={styles.cardDescription}>
                  GPA and preference weight combined
                </p>
              </div>
            </div>

            <div className={styles.sectionDivider} />

            <div className={styles.sectionHeading}>
              <div>
                <h3>Scoring Components</h3>
                <p>Overview of configured scoring rules.</p>
              </div>
            </div>

            <div className={styles.componentGrid}>
              <div className={styles.componentCard}>
                <div className={styles.componentIcon}>
                  <ListOrdered size={20} />
                </div>

                <div className={styles.componentContent}>
                  <span>Preference Score Entries</span>
                  <strong>{preferenceScores.length}</strong>
                  <small>
                    Configured preference ranking entries
                  </small>
                </div>
              </div>

              <div className={styles.componentCard}>
                <div className={styles.componentIcon}>
                  <ShieldCheck size={20} />
                </div>

                <div className={styles.componentContent}>
                  <span>Additional Rules</span>
                  <strong>{additionalRules.length}</strong>
                  <small>
                    Additional scoring rules configured
                  </small>
                </div>
              </div>

              <div className={styles.componentCard}>
                <div className={styles.componentIcon}>
                  <CheckCircle2 size={20} />
                </div>

                <div className={styles.componentContent}>
                  <span>Enabled Rules</span>
                  <strong>{enabledRules}</strong>
                  <small>Rules currently active</small>
                </div>
              </div>

              <div className={styles.componentCard}>
                <div className={styles.componentIcon}>
                  <AlertCircle size={20} />
                </div>

                <div className={styles.componentContent}>
                  <span>Disabled Rules</span>
                  <strong>{disabledRules}</strong>
                  <small>Rules currently inactive</small>
                </div>
              </div>
            </div>

            <div className={styles.readiness}>
              <div className={styles.readinessIcon}>
                {isReady ? (
                  <CheckCircle2 size={21} />
                ) : (
                  <AlertCircle size={21} />
                )}
              </div>

              <div className={styles.readinessContent}>
                <strong>
                  {isReady
                    ? "Configuration checks passed"
                    : "Configuration needs attention"}
                </strong>

                <p>
                  {isReady
                    ? "The scoring weights total 100% and preference score entries are configured. Review the detailed settings before allocation."
                    : !weightsValid
                    ? `The scoring weights currently total ${totalWeight}%. They must total 100%.`
                    : "At least one preference score entry is required."}
                </p>
              </div>

              <span
                className={
                  isReady
                    ? styles.readyBadge
                    : styles.attentionBadge
                }
              >
                {isReady ? "Ready" : "Needs attention"}
              </span>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default ScoringConfigSummary;
