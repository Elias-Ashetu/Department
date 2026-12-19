
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { getSelectionPeriods } from "../../../services/scientificDirector/selectionPeriodService.js";

import {
  getAvailableDepartments,
  submitStudentPreferences,
} from "../../../services/student/studentPreferenceService.js";

import SelectionPeriodInfo from "../components/myPereferences/selectionPeriodInfo/SelectionPeriodInfo.jsx";
import DepartmentList from "../components/myPereferences/departmentList/DepartmentList.jsx";
import PreferenceOrder from "../components/myPereferences/preferenceOrder/PreferenceOrder.jsx";
import PreferenceReview from "../components/myPereferences/preferenceReview/PreferenceReview.jsx";

import styles from "./SubmitPreferences.module.css";

// ==========================================
// RESPONSE HELPERS
// ==========================================

const getPeriodsFromResponse = (response) => {
  const possibleArrays = [
    response?.data?.data,
    response?.data?.items,
    response?.data,
    response?.items,
    response,
  ];

  return possibleArrays.find(Array.isArray) || [];
};

const getDepartmentsFromResponse = (response) => {
  if (!Array.isArray(response)) {
    return [];
  }

  return response.map((department) => ({
    ...department,
    approvedCapacity:
      department.approvedCapacity ??
      department.approved_capacity ??
      department.capacity ??
      null,
  }));
};

// ==========================================
// MAIN COMPONENT
// ==========================================

function SubmitPreferences() {
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");

  const [departments, setDepartments] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // SELECTED PERIOD
  // ==========================================

  const selectedPeriod = useMemo(
    () =>
      selectionPeriods.find(
        (period) => String(period.id) === String(selectedPeriodId),
      ),
    [selectionPeriods, selectedPeriodId],
  );

  const maxPreferences =
    Number(selectedPeriod?.maxPreferences) || 3;

  // ==========================================
  // PREFERENCE WINDOW
  // ==========================================

  const preferenceWindow = useMemo(() => {
    if (!selectedPeriod) {
      return {
        isOpen: false,
        message: "Select an open selection period to continue.",
      };
    }

    const now = new Date();

    const start = selectedPeriod.preferenceStartDate
      ? new Date(selectedPeriod.preferenceStartDate)
      : null;

    const end = selectedPeriod.preferenceEndDate
      ? new Date(selectedPeriod.preferenceEndDate)
      : null;

    if (start && !Number.isNaN(start.getTime()) && now < start) {
      return {
        isOpen: false,
        message: "Preference submission has not started yet.",
      };
    }

    if (end && !Number.isNaN(end.getTime()) && now > end) {
      return {
        isOpen: false,
        message: "The preference submission deadline has passed.",
      };
    }

    return {
      isOpen: true,
      message: "Preference submission is currently available.",
    };
  }, [selectedPeriod]);

  // ==========================================
  // LOAD SELECTION PERIODS
  // ==========================================

  const loadSelectionPeriods = useCallback(async () => {
    setLoadingPeriods(true);
    setError("");

    try {
      const response = await getSelectionPeriods({
        status: "OPEN",
        page: 1,
        limit: 100,
      });

      const periods = getPeriodsFromResponse(response);

      setSelectionPeriods(periods);

      setSelectedPeriodId((currentId) => {
        const existingPeriod = periods.find(
          (period) => String(period.id) === String(currentId),
        );

        if (existingPeriod) {
          return String(existingPeriod.id);
        }

        return periods[0]?.id ? String(periods[0].id) : "";
      });
    } catch (err) {
      setError(
        err.message || "Unable to load open selection periods.",
      );

      setSelectionPeriods([]);
      setSelectedPeriodId("");
    } finally {
      setLoadingPeriods(false);
    }
  }, []);

  // ==========================================
  // LOAD AVAILABLE DEPARTMENTS
  // ==========================================

  const loadDepartments = useCallback(async (periodId) => {
    if (!periodId) {
      setDepartments([]);
      setSelectedDepartments([]);
      return;
    }

    setLoadingDepartments(true);
    setError("");
    setSuccess("");

    setDepartments([]);
    setSelectedDepartments([]);

    try {
      const response = await getAvailableDepartments(periodId);

      console.log("Available departments API response:", response);

      const availableDepartments =
        getDepartmentsFromResponse(response);

      console.log(
        "Normalized available departments:",
        availableDepartments,
      );

      setDepartments(availableDepartments);
    } catch (err) {
      setError(
        err.message || "Unable to load available departments.",
      );

      setDepartments([]);
    } finally {
      setLoadingDepartments(false);
    }
  }, []);

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  // ==========================================
  // LOAD DEPARTMENTS WHEN PERIOD CHANGES
  // ==========================================

  useEffect(() => {
    if (selectedPeriodId) {
      loadDepartments(selectedPeriodId);
    } else {
      setDepartments([]);
      setSelectedDepartments([]);
    }
  }, [selectedPeriodId, loadDepartments]);

  // ==========================================
  // ADD DEPARTMENT
  // ==========================================

  const addDepartment = useCallback(
    (department) => {
      setError("");
      setSuccess("");

      setSelectedDepartments((current) => {
        const alreadySelected = current.some(
          (item) => String(item.id) === String(department.id),
        );

        if (alreadySelected) return current;

        if (current.length >= maxPreferences) {
          setError(
            `You can select a maximum of ${maxPreferences} departments.`,
          );
          return current;
        }

        return [...current, department];
      });
    },
    [maxPreferences],
  );

  // ==========================================
  // REMOVE DEPARTMENT
  // ==========================================

  const removeDepartment = useCallback((department) => {
    setError("");
    setSuccess("");

    setSelectedDepartments((current) =>
      current.filter(
        (item) => String(item.id) !== String(department.id),
      ),
    );
  }, []);

  // ==========================================
  // MOVE DEPARTMENT
  // ==========================================

  const moveDepartment = useCallback((index, direction) => {
    setError("");
    setSuccess("");

    setSelectedDepartments((current) => {
      const newIndex = index + direction;

      if (newIndex < 0 || newIndex >= current.length) {
        return current;
      }

      const updated = [...current];

      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];

      return updated;
    });
  }, []);

  // ==========================================
  // SUBMIT PREFERENCES
  // ==========================================

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!selectedPeriodId) {
      setError("There is no open selection period available.");
      return;
    }

    if (!preferenceWindow.isOpen) {
      setError(preferenceWindow.message);
      return;
    }

    if (selectedDepartments.length === 0) {
      setError("Please select at least one department.");
      return;
    }

    if (selectedDepartments.length > maxPreferences) {
      setError(
        `You can select a maximum of ${maxPreferences} departments.`,
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        selectionPeriodId: selectedPeriodId,
        preferences: selectedDepartments.map((department) => ({
          departmentId: department.id,
        })),
      };

      await submitStudentPreferences(payload);

      setSuccess(
        "Your department preferences have been submitted successfully.",
      );

      setSelectedDepartments([]);
    } catch (err) {
      setError(
        err.message || "Unable to submit your preferences.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // SELECTED DEPARTMENT IDS
  // ==========================================

  const selectedDepartmentIds = useMemo(
    () => selectedDepartments.map((department) => department.id),
    [selectedDepartments],
  );

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loadingPeriods) {
    return (
      <div className={styles.loadingState}>
        <LoaderCircle className={styles.spinner} size={26} />
        <p>Loading open selection periods...</p>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <main className={styles.container}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>STUDENT PORTAL</p>

          <h1>Submit Department Preferences</h1>

          <p className={styles.subtitle}>
            Choose your preferred departments and arrange them
            according to your priorities.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={loadSelectionPeriods}
          disabled={loadingPeriods || submitting}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      {error && (
        <div className={styles.alertError} role="alert">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className={styles.alertSuccess} role="status">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      {selectionPeriods.length === 0 ? (
        <section className={styles.emptyState}>
          <Clock size={35} />

          <h2>No Open Selection Period</h2>

          <p>
            There is currently no open selection period available
            for preference submission. Please check again later.
          </p>

          <button
            type="button"
            className={styles.refreshEmptyButton}
            onClick={loadSelectionPeriods}
          >
            <RefreshCw size={16} />
            Check Again
          </button>
        </section>
      ) : (
        <>
          <SelectionPeriodInfo
            periods={selectionPeriods}
            selectedPeriodId={selectedPeriodId}
            onPeriodChange={setSelectedPeriodId}
            period={selectedPeriod}
            maxPreferences={maxPreferences}
            disabled={submitting}
          />

          <div className={styles.selectionGrid}>
            <DepartmentList
              departments={departments}
              selectedDepartmentIds={selectedDepartmentIds}
              selectedCount={selectedDepartments.length}
              maxPreferences={maxPreferences}
              loading={loadingDepartments}
              onAdd={addDepartment}
              onRemove={removeDepartment}
            />

            <div className={styles.rightColumn}>
              <PreferenceOrder
                preferences={selectedDepartments}
                maxPreferences={maxPreferences}
                onMove={moveDepartment}
                onRemove={removeDepartment}
                disabled={submitting}
              />

              <PreferenceReview
                period={selectedPeriod}
                preferences={selectedDepartments}
                onSubmit={handleSubmit}
                submitting={submitting}
                disabled={
                  !preferenceWindow.isOpen ||
                  loadingDepartments ||
                  !selectedPeriodId
                }
              />
            </div>
          </div>
        </>
      )}
    </main>
  );
}

export default SubmitPreferences;
