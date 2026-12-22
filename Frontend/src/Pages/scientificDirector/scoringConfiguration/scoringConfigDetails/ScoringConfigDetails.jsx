
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Pencil,
  FileText,
  AlertCircle,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

import {
  getScoringConfigBySelectionPeriod,
} from "../../../../services/scientificDirector/allocationScoringConfigService";

import styles from "./ScoringConfigDetails.module.css";

const ScoringConfigDetails = () => {
  const { selectionPeriodId } = useParams();
  const navigate = useNavigate();

  const [configuration, setConfiguration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadConfiguration = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const result =
        await getScoringConfigBySelectionPeriod(selectionPeriodId);

      setConfiguration(result);
    } catch (err) {
      setError(
        err.message || "Unable to load scoring configuration."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectionPeriodId]);

  useEffect(() => {
    loadConfiguration();
  }, [loadConfiguration]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <RefreshCw size={25} />
        Loading scoring configuration...
      </div>
    );
  }

  if (error || !configuration) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1>Configuration Details</h1>
            <p>Scoring configuration information.</p>
          </div>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              navigate("/scientific-director/scoring-configurations")
            }
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>

        <div className={styles.error}>
          <AlertCircle size={18} />
          {error || "Scoring configuration not found."}
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => loadConfiguration()}
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  const preferenceScores = configuration.preferenceScores || [];
  const additionalRules = configuration.additionalRules || [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.breadcrumb}>
            Scientific Director / Scoring Configuration / Details
          </div>

          <h1>Scoring Configuration Details</h1>

          <p>
            Review the scoring policy associated with this selection period.
          </p>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => loadConfiguration(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              navigate(
                `/scientific-director/scoring-configurations/${selectionPeriodId}/summary`
              )
            }
          >
            <FileText size={16} />
            Summary
          </button>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={() =>
              navigate(
                `/scientific-director/scoring-configurations/${selectionPeriodId}/edit`
              )
            }
          >
            <Pencil size={16} />
            Update
          </button>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              navigate("/scientific-director/scoring-configurations")
            }
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Scoring Overview</h2>
            <p>Core allocation scoring parameters.</p>
          </div>

          <SlidersHorizontal size={21} />
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span>GPA Weight</span>
            <strong>{configuration.gpaWeight}%</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Preference Weight</span>
            <strong>{configuration.preferenceWeight}%</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Maximum GPA</span>
            <strong>{configuration.maxGpaValue}</strong>
          </div>
        </div>

        <div className={styles.message}>
          <CheckCircle2 size={17} />
          Total scoring weight:{" "}
          {Number(configuration.gpaWeight) +
            Number(configuration.preferenceWeight)}
          %
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Preference Scores</h2>
            <p>Points assigned to each student preference rank.</p>
          </div>

          <span className={styles.status}>
            {preferenceScores.length} Ranks
          </span>
        </div>

        {preferenceScores.length === 0 ? (
          <div className={styles.empty}>
            No preference scores are configured.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Preference Rank</th>
                  <th>Points</th>
                </tr>
              </thead>

              <tbody>
                {[...preferenceScores]
                  .sort((a, b) => a.preferenceRank - b.preferenceRank)
                  .map((item) => (
                    <tr key={item.id || item.preferenceRank}>
                      <td>
                        <strong>Preference {item.preferenceRank}</strong>
                      </td>
                      <td>{item.points} points</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Additional Scoring Rules</h2>
            <p>Additional points for eligible student categories.</p>
          </div>

          <span className={styles.status}>
            {additionalRules.length} Rules
          </span>
        </div>

        {additionalRules.length === 0 ? (
          <div className={styles.empty}>
            No additional scoring rules are configured.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Points</th>
                  <th>Description</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {additionalRules.map((rule) => (
                  <tr key={rule.id || rule.category}>
                    <td>
                      <strong>
                        {(rule.category || "").replaceAll("_", " ")}
                      </strong>
                    </td>
                    <td>{rule.points}</td>
                    <td>{rule.description || "—"}</td>
                    <td>
                      <span
                        className={
                          rule.isEnabled
                            ? styles.status
                            : `${styles.status} ${styles.statusInactive}`
                        }
                      >
                        {rule.isEnabled ? "Enabled" : "Disabled"}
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
};

export default ScoringConfigDetails;
