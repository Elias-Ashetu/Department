import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Info,
  Settings2,
  ListOrdered,
  ShieldCheck,
} from "lucide-react";

import {
  getScoringConfigBySelectionPeriod,
  updateAllocationScoringConfig,
  addPreferenceScores,
  updatePreferenceScore,
  deletePreferenceScore,
  addAdditionalRules,
  updateAdditionalRule,
  deleteAdditionalRule,
} from "../../../../services/scientificDirector/allocationScoringConfigService";

import styles from "./UpdateScoringConfig.module.css";

const RULE_CATEGORIES = [
  "DISABILITY",
  "FEMALE_AFFIRMATIVE_ACTION",
  "DEVELOPING_REGION",
  "ADDITIONAL_QUALIFICATION",
];

const UpdateScoringConfig = () => {
  const { selectionPeriodId } = useParams();
  const navigate = useNavigate();

  const [config, setConfig] = useState(null);

  const [gpaWeight, setGpaWeight] = useState("");
  const [preferenceWeight, setPreferenceWeight] = useState("");
  const [maxGpaValue, setMaxGpaValue] = useState("");

  const [preferenceScores, setPreferenceScores] = useState([]);
  const [additionalRules, setAdditionalRules] = useState([]);

  const [deletedPreferenceIds, setDeletedPreferenceIds] = useState([]);
  const [deletedRuleIds, setDeletedRuleIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await getScoringConfigBySelectionPeriod(
        selectionPeriodId
      );

      setConfig(result);

      setGpaWeight(String(result.gpaWeight ?? ""));
      setPreferenceWeight(String(result.preferenceWeight ?? ""));
      setMaxGpaValue(String(result.maxGpaValue ?? ""));

      setPreferenceScores(
        (result.preferenceScores || []).map((item) => ({
          ...item,
          preferenceRank: String(item.preferenceRank ?? ""),
          points: String(item.points ?? ""),
          isNew: false,
        }))
      );

      setAdditionalRules(
        (result.additionalRules || []).map((item) => ({
          ...item,
          points: String(item.points ?? ""),
          description: item.description || "",
          isEnabled: Boolean(item.isEnabled),
          isNew: false,
        }))
      );

      setDeletedPreferenceIds([]);
      setDeletedRuleIds([]);
    } catch (err) {
      setError(err.message || "Unable to load configuration.");
    } finally {
      setLoading(false);
    }
  }, [selectionPeriodId]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const totalWeight =
    (gpaWeight === "" ? 0 : Number(gpaWeight)) +
    (preferenceWeight === "" ? 0 : Number(preferenceWeight));

  const mainSettingsChanged = () => {
    return (
      Number(gpaWeight) !== Number(config.gpaWeight) ||
      Number(preferenceWeight) !== Number(config.preferenceWeight) ||
      Number(maxGpaValue) !== Number(config.maxGpaValue)
    );
  };

  const updateMainSettings = async () => {
    if (!mainSettingsChanged()) return;

    await updateAllocationScoringConfig(config.id, {
      gpaWeight: Number(gpaWeight),
      preferenceWeight: Number(preferenceWeight),
      maxGpaValue: Number(maxGpaValue),
    });
  };

  // Preference score helpers

  const updatePreferenceLocal = (index, field, value) => {
    setPreferenceScores((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const addPreferenceLocal = () => {
    const nextRank =
      Math.max(
        0,
        ...preferenceScores.map((item) =>
          Number(item.preferenceRank) || 0
        )
      ) + 1;

    setPreferenceScores((current) => [
      ...current,
      {
        preferenceRank: String(nextRank),
        points: "0",
        isNew: true,
      },
    ]);
  };

  const removePreferenceLocal = (item, index) => {
    if (
      !item.isNew &&
      item.id &&
      !deletedPreferenceIds.includes(item.id)
    ) {
      setDeletedPreferenceIds((current) => [
        ...current,
        item.id,
      ]);
    }

    setPreferenceScores((current) =>
      current.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // Additional rule helpers

  const updateRuleLocal = (index, field, value) => {
    setAdditionalRules((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const addRuleLocal = () => {
    const usedCategories = additionalRules.map(
      (rule) => rule.category
    );

    const category = RULE_CATEGORIES.find(
      (item) => !usedCategories.includes(item)
    );

    if (!category) return;

    setAdditionalRules((current) => [
      ...current,
      {
        category,
        points: "0",
        isEnabled: true,
        description: "",
        isNew: true,
      },
    ]);
  };

  const removeRuleLocal = (rule, index) => {
    if (
      !rule.isNew &&
      rule.id &&
      !deletedRuleIds.includes(rule.id)
    ) {
      setDeletedRuleIds((current) => [
        ...current,
        rule.id,
      ]);
    }

    setAdditionalRules((current) =>
      current.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // Validation

  const validateChanges = () => {
    if (
      gpaWeight === "" ||
      preferenceWeight === "" ||
      !Number.isFinite(Number(gpaWeight)) ||
      !Number.isFinite(Number(preferenceWeight)) ||
      Number(gpaWeight) < 0 ||
      Number(preferenceWeight) < 0 ||
      Number(gpaWeight) > 100 ||
      Number(preferenceWeight) > 100 ||
      totalWeight !== 100
    ) {
      return "GPA and preference weights must be valid numbers totaling 100%.";
    }

    if (
      maxGpaValue === "" ||
      !Number.isFinite(Number(maxGpaValue)) ||
      Number(maxGpaValue) <= 0
    ) {
      return "Maximum GPA value must be greater than zero.";
    }

    const ranks = preferenceScores.map((item) =>
      Number(item.preferenceRank)
    );

    for (const item of preferenceScores) {
      if (
        item.preferenceRank === "" ||
        !Number.isInteger(Number(item.preferenceRank)) ||
        Number(item.preferenceRank) < 1
      ) {
        return "Every preference rank must be a positive whole number.";
      }

      if (
        item.points === "" ||
        !Number.isFinite(Number(item.points)) ||
        Number(item.points) < 0
      ) {
        return "Preference points must be valid non-negative numbers.";
      }
    }

    if (new Set(ranks).size !== ranks.length) {
      return "Preference ranks must be unique.";
    }

    const categories = additionalRules.map(
      (rule) => rule.category
    );

    if (new Set(categories).size !== categories.length) {
      return "Additional rule categories must be unique.";
    }

    for (const rule of additionalRules) {
      if (
        !RULE_CATEGORIES.includes(rule.category) ||
        rule.points === "" ||
        !Number.isFinite(Number(rule.points)) ||
        Number(rule.points) < 0
      ) {
        return "Every additional rule must have a valid category and non-negative points.";
      }
    }

    return "";
  };

  // Save all changes

  const handleSaveAll = async () => {
    setError("");
    setMessage("");
    setSuccessMessage("");

    const validationError = validateChanges();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);

      let changesSaved = 0;

      // 1. Main configuration

      if (mainSettingsChanged()) {
        await updateMainSettings();
        changesSaved++;
      }

      // 2. Add preference scores

      const newPreferences = preferenceScores.filter(
        (item) => item.isNew
      );

      if (newPreferences.length > 0) {
        await addPreferenceScores(
          config.id,
          newPreferences.map((item) => ({
            preferenceRank: Number(item.preferenceRank),
            points: Number(item.points),
          }))
        );

        changesSaved++;
      }

      // 3. Update existing preference scores

      const originalPreferences = config.preferenceScores || [];

      for (const item of preferenceScores) {
        if (item.isNew) continue;

        const original = originalPreferences.find(
          (oldItem) => oldItem.id === item.id
        );

        if (!original) continue;

        const rankChanged =
          Number(item.preferenceRank) !==
          Number(original.preferenceRank);

        const pointsChanged =
          Number(item.points) !== Number(original.points);

        if (rankChanged || pointsChanged) {
          await updatePreferenceScore(config.id, item.id, {
            preferenceRank: Number(item.preferenceRank),
            points: Number(item.points),
          });

          changesSaved++;
        }
      }

      // 4. Delete preference scores

      for (const id of deletedPreferenceIds) {
        await deletePreferenceScore(config.id, id);
        changesSaved++;
      }

      // 5. Add additional rules

      const newRules = additionalRules.filter(
        (rule) => rule.isNew
      );

      if (newRules.length > 0) {
        await addAdditionalRules(
          config.id,
          newRules.map((rule) => ({
            category: rule.category,
            points: Number(rule.points),
            isEnabled: Boolean(rule.isEnabled),
            description: (rule.description || "").trim(),
          }))
        );

        changesSaved++;
      }

      // 6. Update existing additional rules

      const originalRules = config.additionalRules || [];

      for (const rule of additionalRules) {
        if (rule.isNew) continue;

        const original = originalRules.find(
          (oldRule) => oldRule.id === rule.id
        );

        if (!original) continue;

        const pointsChanged =
          Number(rule.points) !== Number(original.points);

        const enabledChanged =
          Boolean(rule.isEnabled) !== Boolean(original.isEnabled);

        const descriptionChanged =
          (rule.description || "").trim() !==
          (original.description || "").trim();

        if (
          pointsChanged ||
          enabledChanged ||
          descriptionChanged
        ) {
          await updateAdditionalRule(config.id, rule.id, {
            points: Number(rule.points),
            isEnabled: Boolean(rule.isEnabled),
            description: (rule.description || "").trim(),
          });

          changesSaved++;
        }
      }

      // 7. Delete additional rules

      for (const id of deletedRuleIds) {
        await deleteAdditionalRule(config.id, id);
        changesSaved++;
      }

      if (changesSaved === 0) {
        setMessage("There are no changes to save.");
        return;
      }

      await loadConfig();

      setSuccessMessage(
        "All scoring configuration changes were saved successfully."
      );
    } catch (err) {
      setError(
        `${err.message || "Unable to save all changes."} Some changes may already have been saved. Refresh the configuration to verify the current backend data.`
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <RefreshCw size={23} className={styles.spinning} />
        Loading scoring configuration...
      </div>
    );
  }

  if (!config) {
    return (
      <div className={styles.page}>
        <div className={styles.error}>
          <AlertCircle size={18} />
          {error || "Scoring configuration could not be found."}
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
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}

      <div className={styles.header}>
        <div>
          <div className={styles.breadcrumb}>
            Scientific Director / Scoring Configuration / Update
          </div>

          <h1>Update Scoring Configuration</h1>

          <p>
            Modify scoring weights, preference points, and additional
            rules. Review your changes before saving.
          </p>
        </div>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              navigate(
                `/scientific-director/scoring-configurations/${selectionPeriodId}`
              )
            }
            disabled={saving}
          >
            <ArrowLeft size={16} />
            Back to Details
          </button>
        </div>
      </div>

      {/* Feedback */}

      {error && (
        <div className={styles.error}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className={styles.message}>
          <Info size={18} />
          <span>{message}</span>
        </div>
      )}

      {/* Main scoring parameters */}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>
              <Settings2 size={19} />
            </div>

            <div>
              <h2>Main Scoring Parameters</h2>
              <p>
                Configure how GPA and student preferences contribute
                to allocation scoring.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label htmlFor="gpaWeight">GPA Weight (%)</label>
            <input
              id="gpaWeight"
              type="number"
              min="0"
              max="100"
              value={gpaWeight}
              onChange={(event) => setGpaWeight(event.target.value)}
              disabled={saving}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="preferenceWeight">
              Preference Weight (%)
            </label>
            <input
              id="preferenceWeight"
              type="number"
              min="0"
              max="100"
              value={preferenceWeight}
              onChange={(event) =>
                setPreferenceWeight(event.target.value)
              }
              disabled={saving}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="maxGpaValue">Maximum GPA Value</label>
            <input
              id="maxGpaValue"
              type="number"
              min="0.01"
              step="0.01"
              value={maxGpaValue}
              onChange={(event) =>
                setMaxGpaValue(event.target.value)
              }
              disabled={saving}
            />
          </div>
        </div>

        <div className={styles.weightIndicator}>
          <div>
            <span>Total scoring weight</span>
            <small>GPA weight + preference weight must equal 100%</small>
          </div>

          <strong
            className={
              totalWeight === 100
                ? styles.valid
                : styles.invalid
            }
          >
            {totalWeight}%{" "}
            {totalWeight === 100
              ? "✓ Valid"
              : "— Must equal 100%"}
          </strong>
        </div>
      </section>

      {/* Preference scores */}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>
              <ListOrdered size={19} />
            </div>

            <div>
              <h2>Preference Scores</h2>
              <p className={styles.preferenceWarning}>
                Preference ranks must match the maximum preferences allowed
                for the selected period.
              </p>
            </div>
          </div>

          <button
            className={styles.addButton}
            type="button"
            onClick={addPreferenceLocal}
            disabled={saving}
          >
            <Plus size={16} />
            Add Rank
          </button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Preference Rank</th>
                <th>Points</th>
                <th>Type</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {preferenceScores.map((item, index) => (
                <tr key={item.id || `new-${index}`}>
                  <td>
                    <input
                      className={styles.inlineInput}
                      type="number"
                      min="1"
                      value={item.preferenceRank}
                      onChange={(event) =>
                        updatePreferenceLocal(
                          index,
                          "preferenceRank",
                          event.target.value
                        )
                      }
                      disabled={saving}
                    />
                  </td>

                  <td>
                    <input
                      className={styles.inlineInput}
                      type="number"
                      min="0"
                      value={item.points}
                      onChange={(event) =>
                        updatePreferenceLocal(
                          index,
                          "points",
                          event.target.value
                        )
                      }
                      disabled={saving}
                    />
                  </td>

                  <td>
                    <span
                      className={
                        item.isNew
                          ? styles.newBadge
                          : styles.existingBadge
                      }
                    >
                      {item.isNew ? "New" : "Existing"}
                    </span>
                  </td>

                  <td>
                    <button
                      className={styles.deleteButton}
                      type="button"
                      onClick={() =>
                        removePreferenceLocal(item, index)
                      }
                      disabled={saving}
                      title="Remove preference score"
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}

              {preferenceScores.length === 0 && (
                <tr>
                  <td colSpan="4" className={styles.tableEmpty}>
                    No preference scores configured.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Additional scoring rules */}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>
              <ShieldCheck size={19} />
            </div>

            <div>
              <h2>Additional Scoring Rules</h2>
              <p>
                Manage additional points awarded to eligible student
                categories.
              </p>
            </div>
          </div>

          <button
            className={styles.addButton}
            type="button"
            onClick={addRuleLocal}
            disabled={
              saving ||
              additionalRules.length >= RULE_CATEGORIES.length
            }
          >
            <Plus size={16} />
            Add Rule
          </button>
        </div>

        {additionalRules.length > 0 ? (
          <div className={styles.rulesList}>
            {additionalRules.map((rule, index) => (
              <div
                className={styles.ruleRow}
                key={rule.id || `new-${index}`}
              >
                <div className={styles.ruleField}>
                  <label>Rule Category</label>

                  <select
                    value={rule.category}
                    onChange={(event) =>
                      updateRuleLocal(
                        index,
                        "category",
                        event.target.value
                      )
                    }
                    disabled={saving || !rule.isNew}
                    title={
                      !rule.isNew
                        ? "Existing rule categories cannot be changed."
                        : "Select rule category"
                    }
                  >
                    {RULE_CATEGORIES.map((category) => (
                      <option
                        key={category}
                        value={category}
                        disabled={additionalRules.some(
                          (item, itemIndex) =>
                            itemIndex !== index &&
                            item.category === category
                        )}
                      >
                        {category.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.ruleField}>
                  <label>Points</label>

                  <input
                    type="number"
                    min="0"
                    value={rule.points}
                    onChange={(event) =>
                      updateRuleLocal(
                        index,
                        "points",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    placeholder="Points"
                  />
                </div>

                <div className={styles.ruleField}>
                  <label>Description</label>

                  <input
                    value={rule.description || ""}
                    onChange={(event) =>
                      updateRuleLocal(
                        index,
                        "description",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    placeholder="Rule description"
                  />
                </div>

                <div className={styles.ruleField}>
                  <label>Status</label>

                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={Boolean(rule.isEnabled)}
                      onChange={(event) =>
                        updateRuleLocal(
                          index,
                          "isEnabled",
                          event.target.checked
                        )
                      }
                      disabled={saving}
                    />
                    Enabled
                  </label>
                </div>

                <div className={styles.ruleAction}>
                  <button
                    className={styles.deleteButton}
                    type="button"
                    onClick={() => removeRuleLocal(rule, index)}
                    disabled={saving}
                    title="Remove rule"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            No additional rules configured. Use Add Rule to create one.
          </div>
        )}
      </section>

      {/* Single save action */}

      <div className={styles.bottomActions}>
        <span>
          Review your changes before saving the configuration.
        </span>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleSaveAll}
          disabled={saving}
        >
          {saving ? (
            <RefreshCw size={16} className={styles.spinning} />
          ) : (
            <Save size={16} />
          )}

          {saving ? "Saving Changes..." : "Save All Changes"}
        </button>
      </div>

      {/* Success popup */}

      {successMessage && (
        <div className={styles.successOverlay}>
          <div
            className={styles.successModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="successTitle"
            aria-describedby="successDescription"
          >
            <div className={styles.successIcon}>
              <CheckCircle2 size={30} />
            </div>

            <h2 id="successTitle">Changes Saved Successfully</h2>

            <p id="successDescription">
              {successMessage} Your scoring configuration has been updated
              and the latest saved values are now loaded.
            </p>

            <button
              type="button"
              className={styles.primaryButton}
              onClick={() =>
                navigate(
                  `/scientific-director/scoring-configurations/${selectionPeriodId}`,
                  { replace: true }
                )
              }
            >
              View Configuration
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpdateScoringConfig;