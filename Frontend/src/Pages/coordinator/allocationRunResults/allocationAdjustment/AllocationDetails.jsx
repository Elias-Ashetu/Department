
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  Pencil,
  UserMinus,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  History,
} from "lucide-react";

import styles from "./AllocationDetails.module.css";

import {
  getAllocationAdjustmentStudentDetails,
  adjustStudentDepartment,
  reallocateStudent,
  unallocateStudent,
} from "../../../../services/coordinator/allocationRunService";

import { getDepartments } from "../../../../services/admin/departmentService";

// ============================================
// RESPONSE NORMALIZER
// ============================================

const normalizeDetails = (response) => {
  if (response?.data) return response.data;
  return response || {};
};

const formatNumber = (value, digits = 2) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const number = Number(value);

  return Number.isFinite(number) ? number.toFixed(digits) : value;
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function AllocationDetails() {
  const { runId, studentId } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);

  const [error, setError] = useState("");
  const [departmentsError, setDepartmentsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [action, setAction] = useState("");
  const [newDepartmentId, setNewDepartmentId] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  // ============================================
  // BACK TO CANDIDATES
  // ============================================

  const handleBackToCandidates = () => {
  navigate(`/coordinator/allocation-runs/${runId}/adjustments`);
};
  // ============================================
  // FETCH STUDENT DETAILS
  // ============================================

  const fetchDetails = useCallback(
    async (showRefresh = false) => {
      if (!runId || !studentId) {
        setError("Allocation run ID or student ID is missing.");
        setLoading(false);
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getAllocationAdjustmentStudentDetails(
          runId,
          studentId
        );

        setDetails(normalizeDetails(response));
      } catch (err) {
        setError(err.message || "Unable to load student allocation details.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [runId, studentId]
  );

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  // ============================================
  // FETCH DEPARTMENTS
  // ============================================

  useEffect(() => {
    let active = true;

    const fetchDepartments = async () => {
      try {
        setDepartmentsLoading(true);
        setDepartmentsError("");

        const response = await getDepartments();

        if (active) {
          setDepartments(Array.isArray(response) ? response : []);
        }
      } catch (err) {
        if (active) {
          setDepartmentsError(err.message || "Unable to load departments.");
        }
      } finally {
        if (active) {
          setDepartmentsLoading(false);
        }
      }
    };

    fetchDepartments();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // EXTRACT RESPONSE DATA
  // ============================================

  const allocationRun = details?.allocationRun || {};
  const allocationResult = details?.allocationResult || {};

  const student = allocationResult?.student || details?.student || {};

  const studentSnapshot = details?.studentSnapshot || {};

  const preferences = useMemo(() => {
    return Array.isArray(studentSnapshot?.preferencesSnapshot)
      ? studentSnapshot.preferencesSnapshot
      : [];
  }, [studentSnapshot]);

  const evaluations = useMemo(() => {
    return Array.isArray(details?.candidateEvaluations)
      ? details.candidateEvaluations
      : [];
  }, [details]);

  const currentDepartment = allocationResult?.department || {};

  const currentStatus = String(
    allocationResult?.status || "UNKNOWN"
  ).toUpperCase();

  const allocated = currentStatus === "ALLOCATED";

  const currentDepartmentId = allocationResult?.departmentId || "";

  // ============================================
  // NAVIGATE TO STUDENT ADJUSTMENT HISTORY
  // ============================================

  const viewAdjustmentHistory = () => {
    navigate(
      `/coordinator/allocation-adjustments/${runId}/students/${studentId}/history`
    );
  };

  // ============================================
  // ACTION HANDLERS
  // ============================================

  const startAction = (type) => {
    setAction(type);
    setNewDepartmentId("");
    setReason("");
    setActionError("");
    setSuccessMessage("");
  };

  const cancelAction = () => {
    if (saving) return;

    setAction("");
    setNewDepartmentId("");
    setReason("");
    setActionError("");
  };

  const submitAdjustment = async (event) => {
    event.preventDefault();

    if (!reason.trim()) {
      setActionError("Please provide a reason for this adjustment.");
      return;
    }

    if ((action === "adjust" || action === "reallocate") && !newDepartmentId) {
      setActionError("Please select a department.");
      return;
    }

    if (newDepartmentId === currentDepartmentId && action === "adjust") {
      setActionError("Please select a different department.");
      return;
    }

    setSaving(true);
    setActionError("");
    setSuccessMessage("");

    try {
      if (action === "adjust") {
        await adjustStudentDepartment(
          runId,
          studentId,
          newDepartmentId,
          reason.trim()
        );

        setSuccessMessage(
          "Student department changed successfully. The allocation details have been updated."
        );
      } else if (action === "reallocate") {
        await reallocateStudent(
          runId,
          studentId,
          newDepartmentId,
          reason.trim()
        );

        setSuccessMessage(
          "Student allocated successfully. The allocation details have been updated."
        );
      } else if (action === "unallocate") {
        await unallocateStudent(runId, studentId, reason.trim());

        setSuccessMessage(
          "Student unallocated successfully. The allocation details have been updated."
        );
      } else {
        throw new Error("Please select a valid adjustment action.");
      }

      setAction("");
      setNewDepartmentId("");
      setReason("");

      await fetchDetails(true);
    } catch (err) {
      setActionError(
        err.message || "Unable to complete the allocation adjustment."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <Loader2 size={32} className={styles.spin} />
          <p>Loading student allocation details...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error && !details) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBackToCandidates}
        >
          <ArrowLeft size={18} />
          Back to Candidates
        </button>

        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          {error}
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => fetchDetails()}
        >
          Try Again
        </button>
      </div>
    );
  }

  // ============================================
  // MAIN PAGE
  // ============================================

  return (
    <div className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBackToCandidates}
        >
          <ArrowLeft size={18} />
          Back to Candidates
        </button>

        <div className={styles.heading}>
          <div>
            <h1>Student Allocation Details</h1>
            <p>Review student information and manage allocation changes.</p>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.historyButton}
              onClick={viewAdjustmentHistory}
            >
              <History size={17} />
              View Adjustment History
            </button>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={() => fetchDetails(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? styles.spin : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* NOTIFICATIONS */}
      {successMessage && (
        <div className={styles.successMessage} role="status">
          <CheckCircle2 size={20} />
          <div>
            <strong>Adjustment Successful</strong>
            <p>{successMessage}</p>
          </div>
        </div>
      )}

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* STUDENT INFORMATION */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Student Information</h2>
            <p>Basic student and allocation information.</p>
          </div>

          <span
            className={`${styles.statusBadge} ${
              allocated ? styles.allocated : styles.unallocated
            }`}
          >
            {currentStatus}
          </span>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span>Gender</span>
            <strong>{student?.gender || studentSnapshot?.gender || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Enrollment Year</span>
            <strong>{student?.enrollmentYear || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Student Status</span>
            <strong>{student?.studentStatus || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Allocation Status</span>
            <strong>{currentStatus}</strong>
          </div>
        </div>
      </section>

      {/* CURRENT ALLOCATION */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Current Allocation</h2>
            <p>The student's current department assignment.</p>
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span>Current Department</span>
            <strong>{currentDepartment?.name || "Not allocated"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Department Code</span>
            <strong>{currentDepartment?.code || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Preference Rank</span>
            <strong>{allocationResult?.preferenceRank ?? "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Allocation Method</span>
            <strong>{allocationResult?.allocationMethod || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Total Allocation Score</span>
            <strong>{formatNumber(allocationResult?.totalScore)}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Allocation Reason</span>
            <strong>{allocationResult?.reason || "—"}</strong>
          </div>
        </div>
      </section>

      {/* ALLOCATION RUN */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Allocation Run Information</h2>
            <p>Information about the completed allocation run.</p>
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span>Run Number</span>
            <strong>{allocationRun?.runNumber ?? "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Run Status</span>
            <strong>{allocationRun?.status || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Algorithm Version</span>
            <strong>{allocationRun?.algorithmVersion || "—"}</strong>
          </div>

          <div className={styles.infoItem}>
            <span>Completed At</span>
            <strong>
              {allocationRun?.completedAt
                ? new Date(allocationRun.completedAt).toLocaleString()
                : "—"}
            </strong>
          </div>
        </div>
      </section>

      {/* GPA AND SCORING */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>GPA and Scoring Details</h2>
            <p>Scores captured during the allocation process.</p>
          </div>
        </div>

        <div className={styles.scoreGrid}>
          <div className={styles.scoreCard}>
            <span>Semester GPA</span>
            <strong>{formatNumber(studentSnapshot?.semesterGPA)}</strong>
          </div>

          <div className={styles.scoreCard}>
            <span>GPA Score</span>
            <strong>{formatNumber(studentSnapshot?.gpaScore)}</strong>
          </div>

          <div className={styles.scoreCard}>
            <span>Region Points</span>
            <strong>{formatNumber(studentSnapshot?.regionPoints)}</strong>
          </div>

          <div className={styles.scoreCard}>
            <span>Female Points</span>
            <strong>{formatNumber(studentSnapshot?.femalePoints)}</strong>
          </div>

          <div className={styles.scoreCard}>
            <span>Disability Points</span>
            <strong>{formatNumber(studentSnapshot?.disabilityPoints)}</strong>
          </div>

          <div className={styles.scoreCard}>
            <span>Snapshot Total Score</span>
            <strong>{formatNumber(studentSnapshot?.totalScore)}</strong>
          </div>
        </div>
      </section>

      {/* STUDENT PREFERENCES */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Student Department Preferences</h2>
            <p>Departments selected by the student before allocation.</p>
          </div>

          <span>{preferences.length} preferences</span>
        </div>

        {preferences.length === 0 ? (
          <div className={styles.emptyState}>
            No preference information is available.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Department Code</th>
                  <th>Department Name</th>
                  <th>Evaluation</th>
                </tr>
              </thead>

              <tbody>
                {preferences.map((preference) => {
                  const evaluation = evaluations.find(
                    (item) => item.departmentId === preference.departmentId
                  );

                  return (
                    <tr key={preference.departmentId}>
                      <td>{preference.preferenceRank}</td>
                      <td>{preference.departmentCode || "—"}</td>
                      <td>{preference.departmentName || "—"}</td>
                      <td>{evaluation?.evaluationStatus || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* CANDIDATE EVALUATIONS */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Candidate Evaluation Results</h2>
            <p>Department scores and evaluation results for this student.</p>
          </div>

          <span>{evaluations.length} evaluations</span>
        </div>

        {evaluations.length === 0 ? (
          <div className={styles.emptyState}>
            No candidate evaluation records are available.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Preference Rank</th>
                  <th>GPA Score</th>
                  <th>Additional Points</th>
                  <th>Total Score</th>
                  <th>Ranking Position</th>
                  <th>Evaluation Status</th>
                </tr>
              </thead>

              <tbody>
                {evaluations.map((evaluation) => (
                  <tr key={evaluation.id}>
                    <td>{evaluation.preferenceRank}</td>
                    <td>{formatNumber(evaluation.gpaScore)}</td>
                    <td>{formatNumber(evaluation.additionalPoints)}</td>
                    <td>{formatNumber(evaluation.totalScore)}</td>
                    <td>{evaluation.rankingPosition ?? "—"}</td>
                    <td>
                      <span
                        className={`${styles.evaluationBadge} ${
                          evaluation.evaluationStatus === "SELECTED"
                            ? styles.selected
                            : styles.notSelected
                        }`}
                      >
                        {evaluation.evaluationStatus || "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ALLOCATION ACTIONS */}
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Allocation Management</h2>
            <p>Perform an allocation adjustment for this student.</p>
          </div>
        </div>

        <div className={styles.actionButtons}>
          {allocated ? (
            <>
              <button
                type="button"
                className={styles.primaryAction}
                onClick={() => startAction("adjust")}
                disabled={saving}
              >
                <Pencil size={17} />
                Change Department
              </button>

              <button
                type="button"
                className={styles.dangerAction}
                onClick={() => startAction("unallocate")}
                disabled={saving}
              >
                <UserMinus size={17} />
                Unallocate Student
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.primaryAction}
              onClick={() => startAction("reallocate")}
              disabled={saving}
            >
              <UserPlus size={17} />
              Allocate Student
            </button>
          )}
        </div>

        {action && (
          <form className={styles.adjustmentForm} onSubmit={submitAdjustment}>
            <h3>
              {action === "adjust"
                ? "Change Student Department"
                : action === "reallocate"
                  ? "Allocate Student"
                  : "Unallocate Student"}
            </h3>

            {(action === "adjust" || action === "reallocate") && (
              <label className={styles.formField}>
                <span>New Department</span>

                <select
                  value={newDepartmentId}
                  onChange={(event) => setNewDepartmentId(event.target.value)}
                  disabled={departmentsLoading || saving}
                  required
                >
                  <option value="">
                    {departmentsLoading
                      ? "Loading departments..."
                      : "Select a department"}
                  </option>

                  {departments
                    .filter((department) => {
                      if (department.isActive === false) return false;

                      if (
                        action === "adjust" &&
                        String(department.id) === String(currentDepartmentId)
                      ) {
                        return false;
                      }

                      return true;
                    })
                    .map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.code} - {department.name}
                      </option>
                    ))}
                </select>

                {departmentsError && (
                  <small className={styles.fieldError}>
                    {departmentsError}
                  </small>
                )}
              </label>
            )}

            <label className={styles.formField}>
              <span>Reason for Adjustment</span>

              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain why this allocation adjustment is required..."
                rows={4}
                disabled={saving}
                required
              />
            </label>

            {actionError && (
              <p className={styles.formError}>
                <AlertCircle size={16} />
                {actionError}
              </p>
            )}

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={cancelAction}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={styles.submitButton}
                disabled={saving || departmentsLoading}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className={styles.spin} />
                    Saving...
                  </>
                ) : (
                  "Confirm Adjustment"
                )}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
