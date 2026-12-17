
import { useCallback, useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  CheckCircle2,
  X,
} from "lucide-react";

import {
  getSelectionPeriods,
} from "../../../services/scientificDirector/selectionPeriodService";

import SelectionPeriodHeader from
  "../components/selectionPeriods/periodHeader/PeriodHeader";

import SelectionPeriodSummary from
  "../components/selectionPeriods/periodSummary/PeriodSummary";

import SelectionPeriodFilters from
  "../components/selectionPeriods/periodFilters/PeriodFilters";

import SelectionPeriodTable from
  "../components/selectionPeriods/periodTable/PeriodTable";

import styles from "./SelectionPeriod.module.css";

const SelectionPeriod = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ========================================
  // STATE
  // ========================================

  const [periods, setPeriods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");

  const [success, setSuccess] = useState(
    location.state?.success || ""
  );

  // ========================================
  // FETCH SELECTION PERIODS
  // ========================================

  const fetchPeriods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {};

      if (status !== "ALL") {
        filters.status = status;
      }

      if (type !== "ALL") {
        filters.type = type;
      }

      const response = await getSelectionPeriods(filters);

      // Backend response:
      // response.data.data = selection periods
      // response.data.pagination = pagination

      const periodsData = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
          ? response.data
          : [];

      setPeriods(periodsData);
    } catch (err) {
      setError(
        err.message || "Unable to load selection periods."
      );

      setPeriods([]);
    } finally {
      setLoading(false);
    }
  }, [status, type]);

  useEffect(() => {
    fetchPeriods();
  }, [fetchPeriods]);

  // ========================================
  // SUCCESS NOTIFICATION
  // ========================================

  useEffect(() => {
    if (!location.state?.success) return;

    setSuccess(location.state.success);

    navigate(location.pathname, {
      replace: true,
      state: {},
    });
  }, [location.state, location.pathname, navigate]);

  // ========================================
  // SEARCH FILTER
  // ========================================

  const filteredPeriods = periods.filter((period) => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return true;

    return (
      period.name?.toLowerCase().includes(searchValue) ||
      period.type?.toLowerCase().includes(searchValue) ||
      period.status?.toLowerCase().includes(searchValue) ||
      period.academicYear?.name?.toLowerCase().includes(searchValue)
    );
  });

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className={styles.page}>

      <SelectionPeriodHeader />

      {/* SUCCESS NOTIFICATION */}

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle2 size={19} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <SelectionPeriodSummary periods={periods} />

      <SelectionPeriodFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        type={type}
        setType={setType}
        onRefresh={fetchPeriods}
        loading={loading}
      />

      <SelectionPeriodTable
        periods={filteredPeriods}
        loading={loading}
        error={error}
        onRetry={fetchPeriods}
        search={search}
        status={status}
        type={type}
      />

    </div>
  );
};

export default SelectionPeriod;
