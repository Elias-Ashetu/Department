import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
  Info,
  ListOrdered,
  Settings2,
} from "lucide-react";

import { getSelectionPeriods } from "../../../../services/scientificDirector/selectionPeriodService";
import {
  createAllocationScoringConfig,
  getScoringConfigBySelectionPeriod,
} from "../../../../services/scientificDirector/allocationScoringConfigService";

import styles from "./CreateScoringConfig.module.css";

const RULE_CATEGORIES = [
  "DISABILITY",
  "FEMALE_AFFIRMATIVE_ACTION",
  "DEVELOPING_REGION",
  "ADDITIONAL_QUALIFICATION",
];

const DEFAULT_PREFERENCE_POINTS = [100, 70, 40];

const extractPeriods = (response) => {
  const payload = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(payload)) return payload;

  const possibleArrays = [
    payload?.selectionPeriods,
    payload?.periods,
    payload?.items,
    payload?.results,
    payload?.data,
  ];

  return possibleArrays.find(Array.isArray) || [];
};

const buildPreferenceScores = (maximum) => {
  const count = Number(maximum);

  if (!Number.isInteger(count) || count < 1) return [];

  return Array.from({ length: count }, (_, index) => ({
    preferenceRank: index + 1,
    points: DEFAULT_PREFERENCE_POINTS[index] ?? 0,
  }));
};

const CreateScoringConfig = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [periods, setPeriods] = useState([]);
  const [selectionPeriodId, setSelectionPeriodId] = useState(
    searchParams.get("selectionPeriodId") || ""
  );

  const [gpaWeight, setGpaWeight] = useState("80");
  const [preferenceWeight, setPreferenceWeight] = useState("20");
  const [maxGpaValue, setMaxGpaValue] = useState("4");

  const [preferenceScores, setPreferenceScores] = useState([]);
  const [additionalRules, setAdditionalRules] = useState([]);

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedPeriod = useMemo(
    () =>
      periods.find(
        (period) => String(period.id) === String(selectionPeriodId)
      ) || null,
    [periods, selectionPeriodId]
  );

  const maxPreferences = Number(selectedPeriod?.maxPreferences);
  const hasValidMaximumPreferences =
    Number.isInteger(maxPreferences) && maxPreferences > 0;

  // Load selection periods.
  useEffect(() => {
    const loadPeriods = async () => {
      try {
        setLoadingPeriods(true);
        setError("");

        const response = await getSelectionPeriods();
        const loadedPeriods = extractPeriods(response);

        setPeriods(loadedPeriods);

        const requestedId = searchParams.get("selectionPeriodId");

        if (
          requestedId &&
          loadedPeriods.some(
            (period) => String(period.id) === requestedId
          )
        ) {
          setSelectionPeriodId(requestedId);
        }
      } catch (err) {
        console.error("Failed to load selection periods:", err);
        setError(err.message || "Unable to load selection periods.");
      } finally {
        setLoadingPeriods(false);
      }
    };

    loadPeriods();
  }, [searchParams]);

  // Generate exactly the number of preference ranks allowed by the period.
  useEffect(() => {
    if (hasValidMaximumPreferences) {
      setPreferenceScores(buildPreferenceScores(maxPreferences));
    } else {
      setPreferenceScores([]);
    }
  }, [selectedPeriod?.id, selectedPeriod?.maxPreferences]);

  const totalWeight = useMemo(
    () => Number(gpaWeight || 0) + Number(preferenceWeight || 0),
    [gpaWeight, preferenceWeight]
  );

  const weightsValid =
    gpaWeight.trim() !== "" &&
    preferenceWeight.trim() !== "" &&
    Number.isFinite(Number(gpaWeight)) &&
    Number.isFinite(Number(preferenceWeight)) &&
    Number(gpaWeight) >= 0 &&
    Number(gpaWeight) <= 100 &&
    Number(preferenceWeight) >= 0 &&
    Number(preferenceWeight) <= 100 &&
    totalWeight === 100;

  const updatePreferencePoints = (index, value) => {
    setPreferenceScores((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              points: value === "" ? "" : Number(value),
            }
          : item
      )
    );
  };

  const addRule = () => {
    const usedCategories = additionalRules.map((rule) => rule.category);

    const nextCategory = RULE_CATEGORIES.find(
      (category) => !usedCategories.includes(category)
    );

    if (!nextCategory) return;

    setAdditionalRules((current) => [
      ...current,
      {
        category: nextCategory,
        points: 0,
        isEnabled: true,
        description: "",
      },
    ]);
  };

  const updateRule = (index, field, value) => {
    setAdditionalRules((current) =>
      current.map((rule, ruleIndex) =>
        ruleIndex === index
          ? {
              ...rule,
              [field]:
                field === "points"
                  ? value === ""
                    ? ""
                    : Number(value)
                  : value,
            }
          : rule
      )
    );
  };

  const removeRule = (index) => {
    setAdditionalRules((current) =>
      current.filter((_, ruleIndex) => ruleIndex !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectionPeriodId || !selectedPeriod) {
      setError("Please select a valid selection period.");
      return;
    }

    if (selectedPeriod.status === "CANCELLED") {
      setError(
        "You cannot create a scoring configuration for a cancelled selection period."
      );
      return;
    }

    if (!hasValidMaximumPreferences) {
      setError(
        "The selected period does not have a valid maximum preference value. Please check its selection-period configuration."
      );
      return;
    }

    if (!weightsValid) {
      setError("GPA weight and preference weight must total exactly 100%.");
      return;
    }

    if (
      maxGpaValue.trim() === "" ||
      !Number.isFinite(Number(maxGpaValue)) ||
      Number(maxGpaValue) <= 0
    ) {
      setError("Maximum GPA value must be greater than zero.");
      return;
    }

    if (preferenceScores.length !== maxPreferences) {
      setError(
        `You must configure exactly ${maxPreferences} preference ranks for this selection period.`
      );
      return;
    }

    const ranks = preferenceScores.map((item) =>
      Number(item.preferenceRank)
    );

    const ranksAreComplete = ranks.every(
      (rank, index) => rank === index + 1
    );

    if (!ranksAreComplete) {
      setError(
        `Preference ranks must cover every rank from 1 to ${maxPreferences}.`
      );
      return;
    }

    if (
      preferenceScores.some(
        (item) =>
          item.points === "" ||
          !Number.isFinite(Number(item.points)) ||
          Number(item.points) < 0
      )
    ) {
      setError("Enter valid non-negative points for every preference rank.");
      return;
    }

    if (
      additionalRules.some(
        (rule) =>
          rule.points === "" ||
          !Number.isFinite(Number(rule.points)) ||
          Number(rule.points) < 0
      )
    ) {
      setError("Additional rule points must be zero or greater.");
      return;
    }

    if (additionalRules.some((rule) => !rule.description.trim())) {
      setError("Enter a description for every additional scoring rule.");
      return;
    }

    if (
      new Set(additionalRules.map((rule) => rule.category)).size !==
      additionalRules.length
    ) {
      setError("Each additional rule category can only be added once.");
      return;
    }

    try {
      setSubmitting(true);

      // Check whether a configuration already exists.
      try {
        await getScoringConfigBySelectionPeriod(selectionPeriodId);

        setError(
          "A scoring configuration already exists for this selection period. Open its details instead."
        );
        return;
      } catch (checkError) {
        if (checkError.status !== 404) {
          throw checkError;
        }
      }

      const payload = {
        selectionPeriodId,
        gpaWeight: Number(gpaWeight),
        preferenceWeight: Number(preferenceWeight),
        maxGpaValue: Number(maxGpaValue),

        preferenceScores: preferenceScores.map((item) => ({
          preferenceRank: Number(item.preferenceRank),
          points: Number(item.points),
        })),

        additionalRules: additionalRules.map((rule) => ({
          category: rule.category,
          points: Number(rule.points),
          isEnabled: Boolean(rule.isEnabled),
          description: rule.description.trim(),
        })),
      };

      await createAllocationScoringConfig(payload);

      setSuccess("Scoring configuration created successfully.");
    } catch (err) {
      setError(err.message || "Unable to create scoring configuration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.breadcrumb}>
            Scientific Director / Scoring Configuration / Create
          </div>

          <h1>Create Scoring Configuration</h1>

          <p>
            Define how GPA, student preferences, and additional criteria
            contribute to department allocation.
          </p>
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

      {error && (
        <div className={styles.error}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Selection Period */}
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Selection Period</h2>
              <p>Select the period this scoring policy belongs to.</p>
            </div>
            <Settings2 size={21} />
          </div>

          <div className={styles.formGrid}>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="selectionPeriod">
                Selection Period <span className={styles.required}>*</span>
              </label>

              <select
                id="selectionPeriod"
                value={selectionPeriodId}
                onChange={(event) => {
                  setSelectionPeriodId(event.target.value);
                  setError("");
                  setSuccess("");
                }}
                disabled={
                  loadingPeriods ||
                  submitting ||
                  periods.length === 0
                }
                required
              >
                <option value="">
                  {loadingPeriods
                    ? "Loading selection periods..."
                    : periods.length === 0
                      ? "No selection periods available"
                      : "Select a selection period"}
                </option>

                {periods.map((period) => (
                  <option
                    key={period.id}
                    value={period.id}
                    disabled={period.status === "CANCELLED"}
                  >
                    {period.name} —{" "}
                    {period.academicYear?.name ||
                      "Academic year unavailable"}{" "}
                    ({period.status})
                  </option>
                ))}
              </select>

              <small>
                The preference limit is determined by the selected period.
              </small>
            </div>

            {selectedPeriod && (
              <>
                <div className={styles.periodInfo}>
                  <span>Academic Year</span>
                  <strong>
                    {selectedPeriod.academicYear?.name || "Not available"}
                  </strong>
                </div>

                <div className={styles.periodInfo}>
                  <span>Period Status</span>
                  <strong>{selectedPeriod.status || "Not available"}</strong>
                </div>

                <div className={`${styles.maximumInfo} ${styles.fullWidth}`}>
                  <div className={styles.maximumIcon}>
                    <ListOrdered size={21} />
                  </div>
                  <div>
                    <span>Maximum Student Preferences</span>
                    <strong>
                      {hasValidMaximumPreferences
                        ? maxPreferences
                        : "Not configured"}
                    </strong>
                    <small>
                      The scoring table below will contain exactly this
                      number of preference ranks.
                    </small>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Scoring Weights */}
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Scoring Weights</h2>
              <p>The two weights must add up to exactly 100%.</p>
            </div>
            <SlidersHorizontal size={21} />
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
                disabled={submitting}
                required
              />
              <small>Contribution of academic performance.</small>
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
                disabled={submitting}
                required
              />
              <small>Contribution of student department preferences.</small>
            </div>

            <div className={styles.field}>
              <label htmlFor="maxGpaValue">Maximum GPA Value</label>
              <input
                id="maxGpaValue"
                type="number"
                min="0.01"
                step="0.01"
                value={maxGpaValue}
                onChange={(event) => setMaxGpaValue(event.target.value)}
                disabled={submitting}
                required
              />
              <small>For example, use 4 for a 4.0 GPA scale.</small>
            </div>
          </div>

          <div className={styles.weightIndicator}>
            <span>Total scoring weight</span>
            <strong
              className={weightsValid ? styles.valid : styles.invalid}
            >
              {totalWeight}%{" "}
              {weightsValid ? "✓" : "— Must equal 100%"}
            </strong>
          </div>
        </section>

        {/* Preference Scores */}
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Preference Scores</h2>
              <p>
                Assign points to every preference rank allowed by the
                selected period.
              </p>
            </div>
            <ListOrdered size={21} />
          </div>

          <div className={styles.preferenceGuide}>
            <div className={styles.guideIcon}>
              <Info size={19} />
            </div>
            <div>
              <strong>How to configure preference scores</strong>
              <p>
                The number of preference ranks must exactly match the
                selected period's maximum preferences. For example, if the
                maximum is 3, configure ranks 1, 2, and 3. Rank 1 normally
                receives the highest points, followed by lower points for
                subsequent ranks. You can use zero points when a rank should
                not contribute to the preference score.
              </p>
              <p>
                Preference ranks are generated automatically. You only need
                to enter the points for each rank.
              </p>
            </div>
          </div>

          {!selectedPeriod ? (
            <div className={styles.empty}>
              Select a selection period to generate its preference ranks.
            </div>
          ) : !hasValidMaximumPreferences ? (
            <div className={styles.empty}>
              The selected period has no valid maximum preference setting.
              Please update the selection period before creating this
              configuration.
            </div>
          ) : (
            <>
              <div className={styles.preferenceSummary}>
                <span>Required preference ranks</span>
                <strong>
                  {preferenceScores.length} of {maxPreferences}
                </strong>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Preference Rank</th>
                      <th>Points</th>
                      <th>Guidance</th>
                    </tr>
                  </thead>

                  <tbody>
                    {preferenceScores.map((item, index) => (
                      <tr key={item.preferenceRank}>
                        <td>
                          <span className={styles.rankBadge}>
                            Rank {item.preferenceRank}
                          </span>
                        </td>

                        <td>
                          <input
                            className={styles.inlineInput}
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.points}
                            disabled={submitting}
                            onChange={(event) =>
                              updatePreferencePoints(
                                index,
                                event.target.value
                              )
                            }
                            aria-label={`Points for preference rank ${item.preferenceRank}`}
                            required
                          />
                        </td>

                        <td className={styles.guidanceCell}>
                          {index === 0
                            ? "Highest preference"
                            : index === maxPreferences - 1
                              ? "Last allowed preference"
                              : "Subsequent preference"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* Additional Scoring Rules */}
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Additional Scoring Rules</h2>
              <p>
                Add optional points for eligible student categories.
              </p>
            </div>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={addRule}
              disabled={
                submitting ||
                additionalRules.length >= RULE_CATEGORIES.length
              }
            >
              <span>+</span>
              Add Rule
            </button>
          </div>

          {additionalRules.length === 0 ? (
            <div className={styles.empty}>
              <SlidersHorizontal size={25} />
              <strong>No additional rules added</strong>
              <span>
                Add a rule if additional scoring criteria are required.
              </span>
            </div>
          ) : (
            additionalRules.map((rule, index) => (
              <div
                className={styles.ruleRow}
                key={`${rule.category}-${index}`}
              >
                <select
                  aria-label="Rule category"
                  value={rule.category}
                  required
                  disabled={submitting}
                  onChange={(event) =>
                    updateRule(index, "category", event.target.value)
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

                <input
                  aria-label="Rule points"
                  type="number"
                  min="0"
                  step="0.01"
                  value={rule.points}
                  required
                  disabled={submitting}
                  onChange={(event) =>
                    updateRule(index, "points", event.target.value)
                  }
                  placeholder="Points"
                />

                <input
                  aria-label="Rule description"
                  value={rule.description}
                  required
                  disabled={submitting}
                  onChange={(event) =>
                    updateRule(index, "description", event.target.value)
                  }
                  placeholder="Description"
                />

                <label className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={rule.isEnabled}
                    disabled={submitting}
                    onChange={(event) =>
                      updateRule(
                        index,
                        "isEnabled",
                        event.target.checked
                      )
                    }
                  />
                  Enabled
                </label>

                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => removeRule(index)}
                  disabled={submitting}
                  aria-label="Remove rule"
                  title="Remove rule"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            ))
          )}
        </section>

        {/* Form Actions */}
        <div className={styles.footerActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              navigate("/scientific-director/scoring-configurations")
            }
            disabled={submitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.primaryButton}
            disabled={
              submitting ||
              loadingPeriods ||
              !selectedPeriod ||
              !hasValidMaximumPreferences ||
              !weightsValid
            }
          >
            <Save size={16} />
            {submitting ? "Creating..." : "Create Configuration"}
          </button>
        </div>
      </form>

      {success && (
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
            <h2 id="successTitle">Configuration Created</h2>
            <p id="successDescription">
              {success} Your scoring policy is ready to use.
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

export default CreateScoringConfig;