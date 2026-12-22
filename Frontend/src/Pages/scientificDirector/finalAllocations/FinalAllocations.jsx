
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  Plus,
  Eye,
  FileCheck2,
  Users,
  CheckCircle2,
  AlertCircle,
  Layers,
  CalendarDays,
  X,
  ShieldCheck,
} from "lucide-react";

import {
  getSelectionPeriods,
} from "../../../services/scientificDirector/selectionPeriodService";

import {
  getAllAllocationSubmissions,
} from "../../../services/scientificDirector/allocationSubmissionService";

import {
  createFinalAllocationVersion,
  getFinalAllocationVersionsBySelectionPeriod,
  getFinalAllocationSummaryBySelectionPeriod,
} from "../../../services/scientificDirector/finalAllocationVersionService";

import styles from "./FinalAllocations.module.css";

const unwrap = (response) => {
  let value = response;

  for (let i = 0; i < 3; i += 1) {
    if (value?.data !== undefined) {
      value = value.data;
    } else {
      break;
    }
  }

  return value;
};

const getArray = (response, keys = []) => {
  const data = unwrap(response);

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatStatus = (status) => {
  if (!status) return "UNKNOWN";

  return status.replaceAll("_", " ");
};

const getStatusClass = (status) => {
  switch (status) {
    case "PUBLISHED":
      return styles.published;
    case "APPROVED":
      return styles.approved;
    case "WITHDRAWN":
      return styles.withdrawn;
    case "SUPERSEDED":
      return styles.superseded;
    default:
      return styles.defaultStatus;
  }
};

function FinalAllocations() {
  const navigate = useNavigate();

  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [versions, setVersions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [approvedSubmissions, setApprovedSubmissions] = useState([]);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showCreateConfirmation, setShowCreateConfirmation] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSelectionPeriods = useCallback(async () => {
    const response = await getSelectionPeriods({});
    const periods = getArray(response, ["selectionPeriods", "periods"]);

    setSelectionPeriods(periods);

    setSelectedPeriodId((current) => {
      if (current && periods.some((period) => period.id === current)) {
        return current;
      }

      return periods[0]?.id || "";
    });
  }, []);

  const loadPageData = useCallback(async () => {
    if (!selectedPeriodId) {
      setVersions([]);
      setSummary(null);
      setApprovedSubmissions([]);
      return;
    }

    const [versionsResult, summaryResult, submissionsResult] =
      await Promise.all([
        getFinalAllocationVersionsBySelectionPeriod(
          selectedPeriodId,
          { status: statusFilter }
        ),
        getFinalAllocationSummaryBySelectionPeriod(selectedPeriodId),
        getAllAllocationSubmissions(),
      ]);

    const versionData = unwrap(versionsResult);
    const summaryData = unwrap(summaryResult);

    const submissions = getArray(submissionsResult, [
      "submissions",
      "items",
    ]);

    setVersions(
      Array.isArray(versionData?.versions) ? versionData.versions : []
    );

    setSummary(
      summaryData?.summary ||
        summaryData?.allocationSummary ||
        summaryData ||
        null
    );

    const matchingApproved = submissions.filter((submission) => {
      const periodId =
        submission?.allocationRun?.selectionPeriodId ||
        submission?.selectionPeriodId;

      return (
        submission?.status === "APPROVED" &&
        periodId === selectedPeriodId &&
        !submission?.finalAllocationVersion
      );
    });

    setApprovedSubmissions(matchingApproved);

    setSelectedSubmissionId((current) => {
      if (
        current &&
        matchingApproved.some((submission) => submission.id === current)
      ) {
        return current;
      }

      return matchingApproved[0]?.id || "";
    });
  }, [selectedPeriodId, statusFilter]);

  const loadInitialData = useCallback(async () => {
    try {
      setError("");
      await loadSelectionPeriods();
    } catch (err) {
      setError(err.message || "Unable to load selection periods.");
    } finally {
      setLoading(false);
    }
  }, [loadSelectionPeriods]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (!selectedPeriodId) return;

    let active = true;

    const load = async () => {
      try {
        setError("");
        await loadPageData();
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load final allocation data.");
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [loadPageData, selectedPeriodId]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");
      setSuccess("");

      await loadSelectionPeriods();
      await loadPageData();
    } catch (err) {
      setError(err.message || "Unable to refresh final allocations.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateVersion = () => {
    if (!selectedSubmissionId) {
      setError("Select an approved submission first.");
      return;
    }

    setError("");
    setSuccess("");
    setShowCreateConfirmation(true);
  };

  const confirmCreateVersion = async () => {
    if (!selectedSubmissionId) {
      setShowCreateConfirmation(false);
      setError("Select an approved submission first.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      await createFinalAllocationVersion(selectedSubmissionId);

      setShowCreateConfirmation(false);
      setSuccess("Final allocation version created successfully.");

      await loadPageData();
    } catch (err) {
      setError(
        err.message || "Unable to create the final allocation version."
      );
    } finally {
      setCreating(false);
    }
  };

  const selectedPeriod = useMemo(
    () => selectionPeriods.find((period) => period.id === selectedPeriodId),
    [selectionPeriods, selectedPeriodId]
  );

  const selectedSubmission = useMemo(
    () =>
      approvedSubmissions.find(
        (submission) => submission.id === selectedSubmissionId
      ),
    [approvedSubmissions, selectedSubmissionId]
  );

  const totalVersions =
    summary?.versionSummary?.totalVersions ??
    summary?.totalVersions ??
    versions.length;

  const totalStudents =
    summary?.allocationSummary?.totalStudents ??
    summary?.totalStudents ??
    0;

  const allocatedStudents =
    summary?.allocationSummary?.allocatedStudents ??
    summary?.allocatedStudents ??
    0;

  const unallocatedStudents =
    summary?.allocationSummary?.unallocatedStudents ??
    summary?.unallocatedStudents ??
    0;

  if (loading) {
    return (
      <div className={styles.state}>
        <div className={styles.spinner} />
        <p>Loading final allocation management...</p>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>ALLOCATION MANAGEMENT</span>
          <h1>Final Allocations</h1>
          <p>
            Manage approved allocation versions and publish official student
            placement results.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={refreshing || creating}
        >
          <RefreshCw
            size={16}
            className={refreshing ? styles.spinning : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && (
        <div className={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <section className={styles.periodSection}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <CalendarDays size={19} />
          </div>

          <div>
            <h2>Selection Period</h2>
            <p>Select a period to manage its final allocation versions.</p>
          </div>
        </div>

        <select
          className={styles.periodSelect}
          value={selectedPeriodId}
          onChange={(event) => {
            setSelectedPeriodId(event.target.value);
            setSuccess("");
            setError("");
          }}
        >
          <option value="">Select selection period</option>

          {selectionPeriods.map((period) => (
            <option key={period.id} value={period.id}>
              {period.name || period.title || "Unnamed selection period"}
              {period.type ? ` — ${period.type}` : ""}
            </option>
          ))}
        </select>

        {selectedPeriod && (
          <div className={styles.periodMeta}>
            <span>{selectedPeriod.type || "Selection period"}</span>
            <span className={styles.metaDot}>•</span>
            <span>{formatStatus(selectedPeriod.status)}</span>

            {selectedPeriod.startDate && (
              <>
                <span className={styles.metaDot}>•</span>
                <span>
                  {formatDate(selectedPeriod.startDate)}
                  {selectedPeriod.endDate
                    ? ` – ${formatDate(selectedPeriod.endDate)}`
                    : ""}
                </span>
              </>
            )}
          </div>
        )}
      </section>

      {!selectedPeriodId ? (
        <div className={styles.emptyState}>
          <Layers size={32} />
          <h3>No selection period available</h3>
          <p>
            Create or select a selection period to manage final allocations.
          </p>
        </div>
      ) : (
        <>
          <section className={styles.summaryGrid}>
            <SummaryCard
              icon={<Layers size={20} />}
              label="Total Versions"
              value={totalVersions}
            />

            <SummaryCard
              icon={<Users size={20} />}
              label="Total Students"
              value={totalStudents}
            />

            <SummaryCard
              icon={<CheckCircle2 size={20} />}
              label="Allocated Students"
              value={allocatedStudents}
              variant="success"
            />

            <SummaryCard
              icon={<AlertCircle size={20} />}
              label="Unallocated Students"
              value={unallocatedStudents}
              variant="warning"
            />
          </section>

          <section className={styles.createSection}>
            <div className={styles.createInfo}>
              <div className={styles.createIcon}>
                <FileCheck2 size={21} />
              </div>

              <div>
                <h2>Create Final Allocation Version</h2>
                <p>
                  Create an official version from an approved coordinator
                  submission. Creating a version does not publish it.
                </p>
              </div>
            </div>

            <div className={styles.createControls}>
              <select
                className={styles.submissionSelect}
                value={selectedSubmissionId}
                onChange={(event) =>
                  setSelectedSubmissionId(event.target.value)
                }
                disabled={approvedSubmissions.length === 0 || creating}
              >
                <option value="">
                  {approvedSubmissions.length
                    ? "Select approved submission"
                    : "No eligible approved submissions"}
                </option>

                {approvedSubmissions.map((submission) => (
                  <option key={submission.id} value={submission.id}>
                    Submission #{submission.submissionNumber ?? "—"}
                    {submission.allocationRun?.runNumber
                      ? ` — Run #${submission.allocationRun.runNumber}`
                      : ""}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={styles.createButton}
                onClick={handleCreateVersion}
                disabled={!selectedSubmissionId || creating}
              >
                <Plus size={17} />
                Create Version
              </button>
            </div>

            {approvedSubmissions.length === 0 && (
              <p className={styles.helperText}>
                An approved submission without an existing final version is
                required before you can create a version.
              </p>
            )}
          </section>

          <section className={styles.versionsSection}>
            <div className={styles.versionsHeader}>
              <div>
                <h2>Allocation Version History</h2>
                <p>
                  Review all versions created for this selection period.
                </p>
              </div>

              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="ALL">All statuses</option>
                <option value="APPROVED">Approved</option>
                <option value="PUBLISHED">Published</option>
                <option value="WITHDRAWN">Withdrawn</option>
                <option value="SUPERSEDED">Superseded</option>
              </select>
            </div>

            {versions.length === 0 ? (
              <div className={styles.emptyState}>
                <Layers size={30} />
                <h3>No allocation versions found</h3>
                <p>
                  There are no versions matching this selection period and
                  status filter.
                </p>
              </div>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Version</th>
                      <th>Submission</th>
                      <th>Status</th>
                      <th>Total Students</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {versions.map((version) => (
                      <tr key={version.id}>
                        <td>
                          <strong>Version {version.versionNumber}</strong>
                        </td>

                        <td>
                          #
                          {version.submission?.submissionNumber ??
                            version.submissionNumber ??
                            "—"}
                        </td>

                        <td>
                          <span
                            className={`${styles.status} ${getStatusClass(
                              version.status
                            )}`}
                          >
                            {formatStatus(version.status)}
                          </span>
                        </td>

                        <td>
                          {version.summary?.totalStudents ??
                            version.totalStudents ??
                            "—"}
                        </td>

                        <td>{formatDate(version.createdAt)}</td>

                        <td>
                          <button
                            type="button"
                            className={styles.viewButton}
                            onClick={() =>
                              navigate(
                                `/scientific-director/final-allocations/${version.id}`
                              )
                            }
                          >
                            <Eye size={16} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {showCreateConfirmation && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !creating
            ) {
              setShowCreateConfirmation(false);
            }
          }}
        >
          <div
            className={styles.confirmModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-version-title"
          >
            <button
              type="button"
              className={styles.modalClose}
              onClick={() => setShowCreateConfirmation(false)}
              disabled={creating}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <div className={styles.confirmIcon}>
              <ShieldCheck size={27} />
            </div>

            <h2 id="create-version-title">
              Create Final Allocation Version?
            </h2>

            <p className={styles.confirmDescription}>
              You are about to create an official final allocation version
              from the selected approved submission.
            </p>

            <div className={styles.confirmDetails}>
              <div>
                <span>Selection Period</span>
                <strong>
                  {selectedPeriod?.name ||
                    selectedPeriod?.title ||
                    "Selected period"}
                </strong>
              </div>

              <div>
                <span>Submission</span>
                <strong>
                  #{selectedSubmission?.submissionNumber ?? "—"}
                  {selectedSubmission?.allocationRun?.runNumber
                    ? ` — Run #${selectedSubmission.allocationRun.runNumber}`
                    : ""}
                </strong>
              </div>
            </div>

            <div className={styles.confirmNotice}>
              <AlertCircle size={17} />
              <span>
                Creating this version will not publish it. You can review
                the version before publishing the official results.
              </span>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setShowCreateConfirmation(false)}
                disabled={creating}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.confirmButton}
                onClick={confirmCreateVersion}
                disabled={creating}
              >
                {creating ? (
                  <>
                    <span className={styles.buttonSpinner} />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Create Version
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({ icon, label, value, variant = "" }) {
  return (
    <article className={styles.summaryCard}>
      <div
        className={`${styles.summaryIcon} ${
          variant ? styles[variant] : ""
        }`}
      >
        {icon}
      </div>

      <div>
        <p>{label}</p>
        <strong>{Number(value || 0).toLocaleString()}</strong>
      </div>
    </article>
  );
}

export default FinalAllocations;
