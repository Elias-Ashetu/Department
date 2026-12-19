import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Clock3,
  RefreshCw,
  History,
} from "lucide-react";

import { getSelectionPeriods } from "../../../../services/scientificDirector/selectionPeriodService.js";
import { getMyPreferenceHistory } from "../../../../services/student/studentPreferenceService.js";

import styles from "./PreferenceHistory.module.css";

const extractHistoryRecords = (response) => {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.data?.history)) return response.data.history;
  if (Array.isArray(response?.data?.records)) return response.data.records;

  return [];
};

const getRecordDate = (record) =>
  record?.submittedAt ||
  record?.createdAt ||
  record?.updatedAt ||
  record?.changedAt ||
  null;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

const getDepartments = (record) => {
  if (Array.isArray(record?.preferences)) {
    return record.preferences;
  }

  if (Array.isArray(record?.departments)) {
    return record.departments;
  }

  if (Array.isArray(record?.preferenceDetails)) {
    return record.preferenceDetails;
  }

  return [];
};

function PreferenceHistory() {
  const [selectionPeriods, setSelectionPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [history, setHistory] = useState([]);

  const [loadingPeriods, setLoadingPeriods] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");

  const loadSelectionPeriods = useCallback(async () => {
    try {
      setLoadingPeriods(true);
      setError("");

      const response = await getSelectionPeriods({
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

  const loadHistory = useCallback(async (periodId) => {
    if (!periodId) {
      setHistory([]);
      return;
    }

    try {
      setLoadingHistory(true);
      setError("");

      const response = await getMyPreferenceHistory({
        selectionPeriodId: periodId,
        page: 1,
        limit: 10,
      });

      setHistory(extractHistoryRecords(response));
    } catch (err) {
      setHistory([]);
      setError(err.message || "Failed to load preference history.");
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadSelectionPeriods();
  }, [loadSelectionPeriods]);

  useEffect(() => {
    if (selectedPeriodId) {
      loadHistory(selectedPeriodId);
    } else {
      setHistory([]);
    }
  }, [selectedPeriodId, loadHistory]);

  const selectedPeriod = useMemo(
    () => selectionPeriods.find((period) => period.id === selectedPeriodId),
    [selectionPeriods, selectedPeriodId],
  );

  const handleRefresh = () => {
    if (selectedPeriodId) {
      loadHistory(selectedPeriodId);
    } else {
      loadSelectionPeriods();
    }
  };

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
          <h1>Preference History</h1>
          <p>
            Review previous versions of your submitted department preferences.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loadingHistory}
        >
          <RefreshCw
            size={17}
            className={loadingHistory ? styles.spinner : ""}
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

      {selectionPeriods.length > 0 && (
        <div className={styles.periodSelector}>
          <label htmlFor="historySelectionPeriod">Selection Period</label>
          <select
            id="historySelectionPeriod"
            value={selectedPeriodId}
            onChange={(event) => setSelectedPeriodId(event.target.value)}
          >
            {selectionPeriods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name} — {period.academicYear?.name || "Academic year"}
              </option>
            ))}
          </select>
        </div>
      )}

      {!selectionPeriods.length && !error && (
        <div className={styles.emptyState}>
          <CalendarDays size={32} />
          <h3>No selection periods found</h3>
          <p>
            Preference history will appear here when selection periods are
            available.
          </p>
        </div>
      )}

      {selectedPeriod && (
        <div className={styles.periodInfo}>
          <div>
            <span>Selection period</span>
            <strong>{selectedPeriod.name}</strong>
          </div>
          <div>
            <span>Academic year</span>
            <strong>
              {selectedPeriod.academicYear?.name || "Not available"}
            </strong>
          </div>
          <div>
            <span>History records</span>
            <strong>{history.length}</strong>
          </div>
        </div>
      )}

      {loadingHistory ? (
        <div className={styles.loadingState}>
          <RefreshCw className={styles.spinner} size={24} />
          <p>Loading preference history...</p>
        </div>
      ) : (
        selectedPeriodId &&
        !error &&
        (history.length > 0 ? (
          <section className={styles.historySection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Previous Submissions</h2>
                <p>Your recorded preference changes and submissions.</p>
              </div>
              <span className={styles.count}>{history.length} records</span>
            </div>

            <div className={styles.historyList}>
              {history.map((record, index) => {
                const departments = getDepartments(record);
                const recordDate = getRecordDate(record);

                return (
                  <article
                    className={styles.historyItem}
                    key={record.id || `${recordDate || "record"}-${index}`}
                  >
                    <div className={styles.timeline}>
                      <div className={styles.timelineIcon}>
                        <History size={17} />
                      </div>
                      {index !== history.length - 1 && (
                        <div className={styles.timelineLine} />
                      )}
                    </div>

                    <div className={styles.historyContent}>
                      <div className={styles.recordHeader}>
                        <div>
                          <h3>
                            {record.version
                              ? `Preference version ${record.version}`
                              : `History record ${history.length - index}`}
                          </h3>
                          <span className={styles.recordDate}>
                            <Clock3 size={13} />
                            {formatDate(recordDate)}
                          </span>
                        </div>

                        {record.action && (
                          <span className={styles.actionLabel}>
                            {String(record.action).replaceAll("_", " ")}
                          </span>
                        )}
                      </div>

                      {record.reason && (
                        <p className={styles.reason}>
                          <strong>Reason:</strong> {record.reason}
                        </p>
                      )}

                      {departments.length > 0 ? (
                        <div className={styles.departmentList}>
                          {departments
                            .slice()
                            .sort(
                              (a, b) =>
                                (a.preferenceRank || a.rank || 0) -
                                (b.preferenceRank || b.rank || 0),
                            )
                            .map((item, itemIndex) => (
                              <div
                                className={styles.departmentItem}
                                key={
                                  item.id ||
                                  item.departmentId ||
                                  `${record.id}-${itemIndex}`
                                }
                              >
                                <span className={styles.rank}>
                                  {item.preferenceRank ||
                                    item.rank ||
                                    itemIndex + 1}
                                </span>
                                <div>
                                  <strong>
                                    {item.department?.name ||
                                      item.name ||
                                      item.departmentName ||
                                      "Department name unavailable"}
                                  </strong>
                                  <span>
                                    {item.department?.code ||
                                      item.code ||
                                      item.departmentCode ||
                                      ""}
                                  </span>
                                </div>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <p className={styles.noDetails}>
                          This history record does not include department
                          details in the available response.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : (
          <div className={styles.emptyState}>
            <History size={32} />
            <h3>No preference history yet</h3>
            <p>
              Previous preference versions will appear here after you update
              your submitted preferences.
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default PreferenceHistory;
