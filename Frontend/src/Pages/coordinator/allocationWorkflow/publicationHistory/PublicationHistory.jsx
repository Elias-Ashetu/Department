import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  AlertCircle,
} from "lucide-react";

import {
  getAllocationWorkflowOverview,
  getAllocationWorkflowByPeriod,
} from "../../../../services/coordinator/allocationWorkflowService";

import styles from "./PublicationHistory.module.css";

const getDisplayValue = (value, fallback = "—") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.label ||
      value.title ||
      value.code ||
      value.status ||
      fallback
    );
  }

  return String(value);
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getEventType = (event) =>
  String(
    event?.eventType ||
      event?.type ||
      event?.action ||
      event?.status ||
      "UNKNOWN",
  ).toUpperCase();

const getEventDate = (event) =>
  event?.createdAt ||
  event?.eventDate ||
  event?.publishedAt ||
  event?.withdrawnAt ||
  event?.updatedAt;

const getVersionNumber = (event, version) =>
  event?.versionNumber ??
  event?.finalAllocationVersion?.versionNumber ??
  event?.version?.versionNumber ??
  version?.versionNumber ??
  "—";

const getEventLabel = (type) => {
  const labels = {
    PUBLISHED: "Published",
    WITHDRAWN: "Withdrawn",
    SUPERSEDED: "Superseded",
    APPROVED: "Approved",
    CREATED: "Created",
  };

  return labels[type] || type.replaceAll("_", " ");
};

const getEventDescription = (event, type) => {
  if (event?.reason || event?.comment || event?.description) {
    return event.reason || event.comment || event.description;
  }

  const descriptions = {
    PUBLISHED: "Final allocation version was published.",
    WITHDRAWN: "Final allocation version was withdrawn.",
    SUPERSEDED: "This version was superseded by another version.",
    APPROVED: "Final allocation version was approved.",
    CREATED: "Final allocation version was created.",
  };

  return descriptions[type] || "Publication event recorded.";
};

const PublicationHistory = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [periods, setPeriods] = useState([]);
  const [events, setEvents] = useState([]);

  const [selectedPeriodId, setSelectedPeriodId] = useState(
    searchParams.get("selectionPeriodId") || "ALL",
  );
  const [eventFilter, setEventFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadPublicationHistory = useCallback(async () => {
    try {
      setError("");

      const overview = await getAllocationWorkflowOverview();

      const availablePeriods = Array.isArray(overview?.periods)
        ? overview.periods
        : [];

      const periodResults = await Promise.allSettled(
        availablePeriods.map(async (period) => {
          const workflow = await getAllocationWorkflowByPeriod(period.id);

          const versions = Array.isArray(workflow?.finalAllocationVersions)
            ? workflow.finalAllocationVersions
            : [];

          // Include the latest version if it is not already in the versions list.
          const allVersions = [...versions];

          const latestVersion = workflow?.latestFinalVersion;

          if (
            latestVersion?.id &&
            !allVersions.some((version) => version.id === latestVersion.id)
          ) {
            allVersions.push(latestVersion);
          }

          return allVersions.flatMap((version) => {
            const publicationEvents = Array.isArray(version?.publicationEvents)
              ? version.publicationEvents
              : [];

            return publicationEvents.map((event, index) => ({
              ...event,
              id: event.id || `${version.id || period.id}-${index}`,
              versionId: version.id,
              versionNumber: event.versionNumber ?? version.versionNumber,
              versionStatus: version.status,
              selectionPeriodId: period.id,
              selectionPeriod: workflow?.selectionPeriod || period,
            }));
          });
        }),
      );

      const allEvents = periodResults
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value);

      const eventMap = new Map();

      allEvents.forEach((event) => {
        const key =
          event.id ||
          `${event.versionId}-${getEventType(event)}-${getEventDate(event)}`;

        eventMap.set(key, event);
      });

      const sortedEvents = Array.from(eventMap.values()).sort(
        (a, b) =>
          new Date(getEventDate(b) || 0).getTime() -
          new Date(getEventDate(a) || 0).getTime(),
      );

      setPeriods(availablePeriods);
      setEvents(sortedEvents);

      const requestedPeriodId = searchParams.get("selectionPeriodId");

      if (
        requestedPeriodId &&
        availablePeriods.some((period) => period.id === requestedPeriodId)
      ) {
        setSelectedPeriodId(requestedPeriodId);
      } else if (requestedPeriodId) {
        setSelectedPeriodId("ALL");
        setSearchParams({}, { replace: true });
      }
    } catch (err) {
      setError(err.message || "Failed to load publication history.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    loadPublicationHistory();
  }, [loadPublicationHistory]);

  const handlePeriodChange = (event) => {
    const periodId = event.target.value;

    setSelectedPeriodId(periodId);

    const nextParams = new URLSearchParams(searchParams);

    if (periodId === "ALL") {
      nextParams.delete("selectionPeriodId");
    } else {
      nextParams.set("selectionPeriodId", periodId);
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadPublicationHistory();
  };

  const filteredEvents = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return events.filter((event) => {
      const matchesPeriod =
        selectedPeriodId === "ALL" ||
        event.selectionPeriodId === selectedPeriodId;

      const type = getEventType(event);

      const matchesType = eventFilter === "ALL" || type === eventFilter;

      const searchableText = [
        getVersionNumber(event),
        event.selectionPeriod?.name,
        type,
        event.reason,
        event.comment,
        event.description,
      ]
        .map((value) => getDisplayValue(value, ""))
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesPeriod && matchesType && matchesSearch;
    });
  }, [events, selectedPeriodId, eventFilter, searchTerm]);

  const counts = useMemo(() => {
    const periodEvents = events.filter(
      (event) =>
        selectedPeriodId === "ALL" ||
        event.selectionPeriodId === selectedPeriodId,
    );

    return {
      total: periodEvents.length,
      published: periodEvents.filter(
        (event) => getEventType(event) === "PUBLISHED",
      ).length,
      withdrawn: periodEvents.filter(
        (event) => getEventType(event) === "WITHDRAWN",
      ).length,
      other: periodEvents.filter(
        (event) => !["PUBLISHED", "WITHDRAWN"].includes(getEventType(event)),
      ).length,
    };
  }, [events, selectedPeriodId]);

  const selectedPeriod = periods.find(
    (period) => period.id === selectedPeriodId,
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link
            to={`/coordinator/allocation-workflow${
              selectedPeriodId !== "ALL"
                ? `?selectionPeriodId=${encodeURIComponent(selectedPeriodId)}`
                : ""
            }`}
            className={styles.backLink}
          >
            <ArrowLeft size={16} />
            Back to Allocation Workflow
          </Link>

          <div className={styles.titleRow}>
            <div className={styles.titleIcon}>
              <FileText size={23} />
            </div>

            <div>
              <h1>Publication History</h1>
              <p>
                Track final allocation version publication and withdrawal events
                across selection periods.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={handleRefresh}
          disabled={loading || refreshing}
        >
          <RefreshCw size={16} className={refreshing ? styles.spinning : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={loadPublicationHistory}>
            Retry
          </button>
        </div>
      )}

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon}>
            <FileText size={19} />
          </div>
          <div>
            <span>Total Events</span>
            <strong>{counts.total}</strong>
            <small>Recorded history events</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.publishedIcon}`}>
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span>Published Events</span>
            <strong>{counts.published}</strong>
            <small>Publication actions recorded</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.withdrawnIcon}`}>
            <RotateCcw size={19} />
          </div>
          <div>
            <span>Withdrawn Events</span>
            <strong>{counts.withdrawn}</strong>
            <small>Withdrawal actions recorded</small>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={`${styles.summaryIcon} ${styles.otherIcon}`}>
            <Clock3 size={19} />
          </div>
          <div>
            <span>Other Events</span>
            <strong>{counts.other}</strong>
            <small>Other recorded version events</small>
          </div>
        </div>
      </div>

      <section className={styles.contentSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Version Event Records</h2>
            <p>
              {selectedPeriod
                ? `History for ${getDisplayValue(selectedPeriod.name)}`
                : "Publication history from all selection periods"}
            </p>
          </div>

          <span className={styles.resultCount}>
            {filteredEvents.length}{" "}
            {filteredEvents.length === 1 ? "event" : "events"}
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.filterField}>
            <label htmlFor="publicationPeriod">Selection Period</label>
            <select
              id="publicationPeriod"
              value={selectedPeriodId}
              onChange={handlePeriodChange}
            >
              <option value="ALL">All Selection Periods</option>
              {periods.map((period) => (
                <option key={period.id} value={period.id}>
                  {getDisplayValue(period.name, "Unnamed Period")}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <label htmlFor="eventType">Event Type</label>
            <select
              id="eventType"
              value={eventFilter}
              onChange={(event) => setEventFilter(event.target.value)}
            >
              <option value="ALL">All Events</option>
              <option value="PUBLISHED">Published</option>
              <option value="WITHDRAWN">Withdrawn</option>
              <option value="SUPERSEDED">Superseded</option>
              <option value="APPROVED">Approved</option>
              <option value="CREATED">Created</option>
            </select>
          </div>

          <div className={`${styles.filterField} ${styles.searchField}`}>
            <label htmlFor="publicationSearch">Search History</label>
            <div className={styles.searchInput}>
              <Search size={17} />
              <input
                id="publicationSearch"
                type="text"
                placeholder="Search version, period, reason..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <div className={styles.stateContainer}>
            <RefreshCw size={24} className={styles.spinning} />
            <p>Loading publication history...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <CalendarDays size={25} />
            </div>
            <h3>No Publication Events Found</h3>
            <p>No recorded version events match the selected filters.</p>

            {(searchTerm ||
              eventFilter !== "ALL" ||
              selectedPeriodId !== "ALL") && (
              <button
                type="button"
                className={styles.clearButton}
                onClick={() => {
                  setSearchTerm("");
                  setEventFilter("ALL");
                  setSelectedPeriodId("ALL");
                  setSearchParams({}, { replace: true });
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Final Version</th>
                  <th>Selection Period</th>
                  <th>Event Date</th>
                  <th>Details</th>
                  <th className={styles.actionHeading}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvents.map((event, index) => {
                  const type = getEventType(event);

                  return (
                    <tr key={event.id || `${event.versionId}-${index}`}>
                      <td>
                        <span
                          className={`${styles.eventBadge} ${
                            styles[type.toLowerCase()] || styles.unknown
                          }`}
                        >
                          {getEventLabel(type)}
                        </span>
                      </td>

                      <td>
                        <strong className={styles.versionNumber}>
                          Version {getVersionNumber(event)}
                        </strong>
                      </td>

                      <td>
                        <span className={styles.periodName}>
                          {getDisplayValue(
                            event.selectionPeriod?.name,
                            "Unknown Period",
                          )}
                        </span>
                      </td>

                      <td className={styles.dateCell}>
                        {formatDate(getEventDate(event))}
                      </td>

                      <td>
                        <span className={styles.eventDescription}>
                          {getEventDescription(event, type)}
                        </span>
                      </td>

                      <td>
                        {event.versionId ? (
                          <Link
                            to={`/coordinator/allocation-workflow?selectionPeriodId=${encodeURIComponent(
                              event.selectionPeriodId,
                            )}`}
                            className={styles.viewLink}
                          >
                            View Workflow
                          </Link>
                        ) : (
                          <span className={styles.unavailable}>
                            Unavailable
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className={styles.infoNote}>
        <AlertCircle size={17} />
        <p>
          This page displays events recorded in each final allocation version's
          publication history. It does not infer publication events from the
          current version status.
        </p>
      </div>
    </div>
  );
};

export default PublicationHistory;
