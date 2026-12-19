
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";

import { getSelectionPeriods } from "../../../../services/scientificDirector/selectionPeriodService.js";
import {
  getMyPreferences,
  getAvailableDepartments,
  updateStudentPreferences,
} from "../../../../services/student/studentPreferenceService.js";

import styles from "./SubmittedPreferences.module.css";

const getPreferenceList = (response) => {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

function SubmittedPreferences() {
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [preferences, setPreferences] = useState([]);

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingPreferences, setLoadingPreferences] = useState(false);

  const [editing, setEditing] = useState(false);
  const [draftPreferences, setDraftPreferences] = useState([]);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [reason, setReason] = useState("");

  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadSelectionPeriods = useCallback(async () => {
    try {
      setLoadingPeriods(true);
      setError("");

      const response = await getSelectionPeriods({
        status: "OPEN",
        page: 1,
        limit: 100,
      });

      const periods = response?.data?.data || [];

      setSelectionPeriods(periods);

      setSelectedPeriodId((currentId) => {
        if (currentId && periods.some((period) => period.id === currentId)) {
          return currentId;
        }

        return periods[0]?.id || "";
      });
    } catch (err) {
      setError(err.message || "Failed to load selection periods.");
    } finally {
      setLoadingPeriods(false);
    }
  }, []);

  const loadPreferences = useCallback(async (periodId) => {
    if (!periodId) {
      setPreferences([]);
      return;
    }

    try {
      setLoadingPreferences(true);
      setError("");

      const response = await getMyPreferences({
        selectionPeriodId: periodId,
        page: 1,
        limit: 100,
      });

      const sortedPreferences = [...getPreferenceList(response)].sort(
        (a, b) => a.preferenceRank - b.preferenceRank
      );

      setPreferences(sortedPreferences);
    } catch (err) {
      setPreferences([]);
      setError(err.message || "Failed to load your submitted preferences.");
    } finally {
      setLoadingPreferences(false);
    }
  }, []);

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  useEffect(() => {
    setEditing(false);
    setDraftPreferences([]);
    setReason("");
    setSuccessMessage("");

    if (selectedPeriodId) {
      loadPreferences(selectedPeriodId);
    } else {
      setPreferences([]);
    }
  }, [selectedPeriodId, loadPreferences]);

  const selectedPeriod = useMemo(
    () => selectionPeriods.find((period) => period.id === selectedPeriodId),
    [selectionPeriods, selectedPeriodId]
  );

  const latestSubmissionDate = useMemo(() => {
    if (!preferences.length) return null;

    return preferences.reduce((latest, preference) => {
      if (!preference.submittedAt) return latest;
      if (!latest) return preference.submittedAt;

      return new Date(preference.submittedAt) > new Date(latest)
        ? preference.submittedAt
        : latest;
    }, null);
  }, [preferences]);

  const handlePeriodChange = (event) => {
    setSelectedPeriodId(event.target.value);
  };

  const handleRefresh = () => {
    setSuccessMessage("");

    if (selectedPeriodId) {
      loadPreferences(selectedPeriodId);
    } else {
      loadSelectionPeriods();
    }
  };

  // Open the editor and load departments available for this period.
  const handleStartEditing = async () => {
    try {
      setError("");
      setSuccessMessage("");
      setLoadingDepartments(true);

      const departments = await getAvailableDepartments(selectedPeriodId);
      console.log("getAvailableDepartments", getAvailableDepartments);
      const currentChoices = preferences.map((preference) => ({
        departmentId: preference.departmentId,
        name: preference.department?.name || "Department name unavailable",
        code: preference.department?.code || "",
      }));

      setAvailableDepartments(departments);
      setDraftPreferences(currentChoices);
      setSelectedDepartmentId("");
      setReason("");
      setEditing(true);
    } catch (err) {
      setError(err.message || "Failed to load available departments.");
    } finally {
      setLoadingDepartments(false);
    }
  };

  const handleCancelEditing = () => {
    setEditing(false);
    setDraftPreferences([]);
    setSelectedDepartmentId("");
    setReason("");
    setError("");
  };

  const handleAddDepartment = () => {
    if (!selectedDepartmentId) return;

    const department = availableDepartments.find(
      (item) => item.id === selectedDepartmentId
    );

    if (!department) return;

    if (
      draftPreferences.some(
        (item) => item.departmentId === selectedDepartmentId
      )
    ) {
      setError("This department is already in your preferences.");
      return;
    }

    const maxPreferences = Number(selectedPeriod?.maxPreferences) || 0;

    if (
      maxPreferences > 0 &&
      draftPreferences.length >= maxPreferences
    ) {
      setError(`You can select a maximum of ${maxPreferences} departments.`);
      return;
    }

    setDraftPreferences((current) => [
      ...current,
      {
        departmentId: department.id,
        name: department.name,
        code: department.code || "",
      },
    ]);

    setSelectedDepartmentId("");
    setError("");
  };

  const handleRemoveDepartment = (departmentId) => {
    setDraftPreferences((current) =>
      current.filter((item) => item.departmentId !== departmentId)
    );
  };

  const handleMoveDepartment = (index, direction) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= draftPreferences.length) return;

    setDraftPreferences((current) => {
      const updated = [...current];
      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];
      return updated;
    });
  };

  const handleResubmit = async (event) => {
    event.preventDefault();

    if (!draftPreferences.length) {
      setError("Please select at least one department.");
      return;
    }

    if (reason.trim().length < 10) {
      setError("Please provide a reason of at least 10 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      await updateStudentPreferences({
        selectionPeriodId: selectedPeriodId,
        preferences: draftPreferences.map((item, index) => ({
          departmentId: item.departmentId,
          preferenceRank: index + 1,
        })),
        reason: reason.trim(),
      });

      setEditing(false);
      setDraftPreferences([]);
      setReason("");

      await loadPreferences(selectedPeriodId);

      setSuccessMessage("Your preferences have been updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update your preferences.");
    } finally {
      setSaving(false);
    }
  };

  const alreadySelectedIds = draftPreferences.map(
    (item) => item.departmentId
  );

  const departmentsToAdd = availableDepartments.filter(
    (department) => !alreadySelectedIds.includes(department.id)
  );

  if (loadingPeriods) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>
          <RefreshCw className={styles.spinner} size={24} />
          <p>Loading selection periods...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Submitted Preferences</h1>
          <p>
            View the departments you selected and the order in which you
            submitted your preferences.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loadingPreferences || saving}
          title="Refresh preferences"
        >
          <RefreshCw
            size={17}
            className={loadingPreferences ? styles.spinner : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {selectionPeriods.length > 0 && (
        <div className={styles.periodSelector}>
          <label htmlFor="selectionPeriod">Selection Period</label>

          <select
            id="selectionPeriod"
            value={selectedPeriodId}
            onChange={handlePeriodChange}
            disabled={editing || saving}
          >
            {selectionPeriods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {!selectionPeriods.length && (
        <div className={styles.emptyState}>
          <CalendarDays size={32} />
          <h3>No open selection period</h3>
          <p>
            There is currently no open selection period to display your
            submitted preferences.
          </p>
        </div>
      )}

      {selectedPeriod && (
        <div className={styles.periodInfo}>
          <div>
            <span className={styles.infoLabel}>Selection period</span>
            <h2>{selectedPeriod.name}</h2>
          </div>

          <div>
            <span className={styles.infoLabel}>Academic year</span>
            <strong>
              {selectedPeriod.academicYear?.name || "Not available"}
            </strong>
          </div>

          <div>
            <span className={styles.infoLabel}>Maximum preferences</span>
            <strong>{selectedPeriod.maxPreferences}</strong>
          </div>
        </div>
      )}

      {loadingPreferences ? (
        <div className={styles.loadingState}>
          <RefreshCw className={styles.spinner} size={24} />
          <p>Loading your submitted preferences...</p>
        </div>
      ) : (
        selectedPeriodId &&
        !error && (
          <>
            {preferences.length > 0 ? (
              <>
                <div className={styles.summary}>
                  <div className={styles.summaryIcon}>
                    <ClipboardList size={22} />
                  </div>

                  <div>
                    <strong>{preferences.length} preferences submitted</strong>
                    <p>
                      Last submission: {formatDate(latestSubmissionDate)}
                    </p>
                  </div>
                </div>

                <div className={styles.preferenceSection}>
                  <div className={styles.sectionHeader}>
                    <div>
                      <h2>Your Department Choices</h2>
                      <p>Your submitted preference order.</p>
                    </div>

                    {!editing && (
                      <button
                        type="button"
                        className={styles.editButton}
                        onClick={handleStartEditing}
                        disabled={loadingDepartments || saving}
                      >
                        {loadingDepartments ? (
                          <RefreshCw size={16} className={styles.spinner} />
                        ) : (
                          <Pencil size={16} />
                        )}
                        Edit Preferences
                      </button>
                    )}
                  </div>

                  {editing ? (
                    <form
                      className={styles.editor}
                      onSubmit={handleResubmit}
                    >
                      <div className={styles.editorHeader}>
                        <div>
                          <h3>Edit your department choices</h3>
                          <p>
                            Add, remove, or reorder departments before
                            resubmitting.
                          </p>
                        </div>

                        <span className={styles.count}>
                          {draftPreferences.length} /{" "}
                          {selectedPeriod.maxPreferences} choices
                        </span>
                      </div>

                      <div className={styles.addDepartment}>
                        <select
                          value={selectedDepartmentId}
                          onChange={(event) =>
                            setSelectedDepartmentId(event.target.value)
                          }
                          disabled={
                            departmentsToAdd.length === 0 ||
                            saving
                          }
                        >
                          <option value="">
                            {departmentsToAdd.length === 0
                              ? "No more departments available"
                              : "Select a department to add"}
                          </option>

                          {departmentsToAdd.map((department) => (
                            <option
                              key={department.id}
                              value={department.id}
                            >
                              {department.name}{" "}
                              {department.code ? `(${department.code})` : ""}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className={styles.addButton}
                          onClick={handleAddDepartment}
                          disabled={!selectedDepartmentId || saving}
                        >
                          <Plus size={16} />
                          Add
                        </button>
                      </div>

                      <div className={styles.editorList}>
                        {draftPreferences.map((item, index) => (
                          <div
                            className={styles.editorItem}
                            key={item.departmentId}
                          >
                            <div className={styles.rank}>
                              {index + 1}
                            </div>

                            <div className={styles.departmentInfo}>
                              <h3>{item.name}</h3>
                              <span>
                                {item.code || "Department"}
                              </span>
                            </div>

                            <div className={styles.editorActions}>
                              <button
                                type="button"
                                title="Move up"
                                aria-label="Move department up"
                                onClick={() =>
                                  handleMoveDepartment(index, -1)
                                }
                                disabled={index === 0 || saving}
                              >
                                <ArrowUp size={17} />
                              </button>

                              <button
                                type="button"
                                title="Move down"
                                aria-label="Move department down"
                                onClick={() =>
                                  handleMoveDepartment(index, 1)
                                }
                                disabled={
                                  index === draftPreferences.length - 1 ||
                                  saving
                                }
                              >
                                <ArrowDown size={17} />
                              </button>

                              <button
                                type="button"
                                title="Remove department"
                                aria-label="Remove department"
                                className={styles.removeButton}
                                onClick={() =>
                                  handleRemoveDepartment(item.departmentId)
                                }
                                disabled={saving}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </div>
                        ))}

                        {draftPreferences.length === 0 && (
                          <p className={styles.noDraftChoices}>
                            No departments selected. Add at least one
                            department to continue.
                          </p>
                        )}
                      </div>

                      <div className={styles.reasonField}>
                        <label htmlFor="editReason">
                          Reason for changing preferences
                        </label>
                        <textarea
                          id="editReason"
                          value={reason}
                          onChange={(event) => setReason(event.target.value)}
                          placeholder="Explain why you want to change your preferences..."
                          rows={4}
                          minLength={10}
                          maxLength={1000}
                          disabled={saving}
                          required
                        />
                        <span>
                          {reason.length}/1000 characters (minimum 10)
                        </span>
                      </div>

                      <div className={styles.editorFooter}>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={handleCancelEditing}
                          disabled={saving}
                        >
                          <X size={16} />
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className={styles.resubmitButton}
                          disabled={
                            saving ||
                            !draftPreferences.length ||
                            reason.trim().length < 10
                          }
                        >
                          {saving ? (
                            <RefreshCw
                              size={16}
                              className={styles.spinner}
                            />
                          ) : (
                            <Save size={16} />
                          )}
                          {saving
                            ? "Resubmitting..."
                            : "Resubmit Preferences"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className={styles.preferenceList}>
                      {preferences.map((preference) => (
                        <div
                          className={styles.preferenceItem}
                          key={preference.id}
                        >
                          <div className={styles.rank}>
                            {preference.preferenceRank}
                          </div>

                          <div className={styles.departmentInfo}>
                            <h3>
                              {preference.department?.name ||
                                "Department name unavailable"}
                            </h3>

                            <span>
                              {preference.department?.code ||
                                "Department code unavailable"}
                            </span>
                          </div>

                          <div className={styles.submissionDate}>
                            <span>Submitted</span>
                            <strong>
                              {formatDate(preference.submittedAt)}
                            </strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className={styles.emptyState}>
                <ClipboardList size={32} />
                <h3>No preferences submitted</h3>
                <p>
                  You have not submitted any department preferences for this
                  selection period yet.
                </p>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}

export default SubmittedPreferences;
