
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "./StudentAcademicResults.module.css";

import AcademicRecordFilters from "../../components/studentAcademicResults/academicRecordFilters/AcademicRecordFilters";
import AcademicRecordTable from "../../components/studentAcademicResults/academicRecordTable/AcademicRecordTable";

import {
  getStudentAcademicRecords,
} from "../../../../services/coordinator/studentAcademicResultsService";

import {
  getAcademicYears,
} from "../../../../services/admin/academicYearService";

const PAGE_SIZE = 10;
const SEARCH_DELAY = 500;

const StudentAcademicResults = () => {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    academicYearId: "",
    semester: "",
  });

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    academicYearId: "",
    semester: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [yearError, setYearError] = useState("");

  // Load academic years
  const loadAcademicYears = useCallback(async () => {
    try {
      setYearError("");

      const result = await getAcademicYears();

      setAcademicYears(Array.isArray(result) ? result : []);
    } catch (err) {
      setYearError(
        err.message || "Failed to load academic years."
      );
    }
  }, []);

  // Load student academic records
  const loadRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getStudentAcademicRecords({
        page: pagination.page,
        limit: pagination.limit,
        ...appliedFilters,
      });

      const data = Array.isArray(result.data)
        ? result.data
        : [];

      const pageInfo = result.pagination || {};

      setRecords(data);

      setPagination((previous) => ({
        ...previous,
        page: Number(
          pageInfo.currentPage ?? previous.page
        ),
        limit: Number(
          pageInfo.pageSize ?? previous.limit
        ),
        total: Number(
          pageInfo.total ?? data.length
        ),
        totalPages: Number(
          pageInfo.totalPage ??
          pageInfo.totalPages ??
          pageInfo.pages ??
          1
        ),
      }));
    } catch (err) {
      setRecords([]);
      setError(
        err.message || "Failed to load student academic records."
      );
    } finally {
      setLoading(false);
    }
  }, [
    pagination.page,
    pagination.limit,
    appliedFilters,
  ]);

  // Initial academic-year loading
  useEffect(() => {
    loadAcademicYears();
  }, [loadAcademicYears]);

  // Automatic search and filter application
  useEffect(() => {
    const timer = setTimeout(() => {
      setPagination((previous) => ({
        ...previous,
        page: 1,
      }));

      setAppliedFilters({ ...filters });
    }, SEARCH_DELAY);

    return () => clearTimeout(timer);
  }, [filters]);

  // Fetch records whenever page or applied filters change
  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  // Handle filter changes
  const handleFilterChange = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset all filters
  const handleReset = () => {
    const emptyFilters = {
      search: "",
      academicYearId: "",
      semester: "",
    };

    setFilters(emptyFilters);

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));

    setAppliedFilters(emptyFilters);
  };

  // Pagination
  const handlePageChange = (newPage) => {
    if (
      newPage < 1 ||
      newPage > pagination.totalPages
    ) {
      return;
    }

    setPagination((previous) => ({
      ...previous,
      page: newPage,
    }));
  };

  // View record details
  const handleView = (record) => {
    const recordId = record.id || record._id;

    if (!recordId) return;

    navigate(
      `/coordinator/academic-records/student-results/${recordId}`
    );
  };

  // Correct GPA
  const handleEdit = (record) => {
    const recordId = record.id || record._id;

    if (!recordId) return;

    navigate(
      `/coordinator/academic-records/student-results/${recordId}?edit=true`
    );
  };

  const canGoBack = pagination.page > 1;
  const canGoNext = pagination.page < pagination.totalPages;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Student Academic Results</h1>

          <p>
            View student semester GPA records and manage academic results.
          </p>
        </div>
      </div>

      <div className={styles.content}>
        {yearError && (
          <div className={styles.warning}>
            Academic-year filters could not be loaded: {yearError}
          </div>
        )}

        <AcademicRecordFilters
          filters={filters}
          academicYears={academicYears}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        <div className={styles.resultsHeader}>
          <div>
            <h2>Academic Records</h2>

            <p>
              {pagination.total} record(s) found
            </p>
          </div>
        </div>

        <AcademicRecordTable
          records={records}
          loading={loading}
          error={error}
          onView={handleView}
          onEdit={handleEdit}
        />

        {!loading &&
          !error &&
          pagination.totalPages > 1 && (
            <div className={styles.pagination}>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <div className={styles.paginationActions}>
                <button
                  type="button"
                  disabled={!canGoBack}
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                >
                  Next
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default StudentAcademicResults;
