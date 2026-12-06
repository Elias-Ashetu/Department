
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getDepartmentHeads } from "../../../../services/admin/departmentHeadService.js";

import HeadFilter from "../../components/departmentHead/headFilter/HeadFilter.jsx";
import HeadList from "../../components/departmentHead/headList/HeadList.jsx";

import HeadPagination from "./headPagination/HeadPagination.jsx";

import styles from "./DepartmentHead.module.css";

function DepartmentHead() {
  const navigate = useNavigate();

  const [heads, setHeads] = useState([]);
  const [status, setStatus] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalHeads, setTotalHeads] = useState(0);

  const pageSize = 10;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================
  // FETCH DEPARTMENT HEADS
  // ============================================

  useEffect(() => {
    const fetchHeads = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getDepartmentHeads({
          page: currentPage,
          limit: pageSize,
          isActive:
            status === "ACTIVE"
              ? true
              : status === "INACTIVE"
                ? false
                : undefined,
        });

        setHeads(result.data || []);
        setTotalPages(result.pagination?.totalPage || 1);
        setTotalHeads(result.pagination?.total || 0);
      } catch (err) {
        setError(err.message || "Failed to load Department Heads.");
        setHeads([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHeads();
  }, [currentPage, status]);

  // ============================================
  // HANDLE FILTER CHANGES
  // ============================================

  const handleStatusChange = (value) => {
    setCurrentPage(1);
    setStatus(value);
  };

  const handleAssignmentFilterChange = (value) => {
    setCurrentPage(1);
    setAssignmentFilter(value);
  };

  // ============================================
  // FILTER BY ASSIGNMENT STATUS
  // ============================================

  const filteredHeads = heads.filter((head) => {
    const assignments = head.departmentHeadAssignments || [];

    const hasActiveAssignment = assignments.some(
      (item) => item.status === "ACTIVE"
    );

    if (
      assignmentFilter === "ASSIGNED" &&
      !hasActiveAssignment
    ) {
      return false;
    }

    if (
      assignmentFilter === "UNASSIGNED" &&
      hasActiveAssignment
    ) {
      return false;
    }

    return true;
  });

  // ============================================
  // NAVIGATE TO DEPARTMENT HEAD DETAILS
  // ============================================

  const handleSelectHead = (userId, head) => {
    navigate(`/admin/departments/heads/${userId}`, {
      state: { head },
    });
  };

  // ============================================
  // PAGINATION
  // ============================================

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  return (
    <div className={styles.departmentHeadsPage}>
      <div className={styles.pageHeader}>
        <h1>Department Heads</h1>
        <p>
          View Department Heads and manage their department assignments.
        </p>
      </div>

      <div className={styles.toolbar}>
        <HeadFilter
          status={status}
          onStatusChange={handleStatusChange}
          assignmentFilter={assignmentFilter}
          onAssignmentFilterChange={handleAssignmentFilterChange}
          onAssign={() =>
            navigate("/admin/departments/heads/assign")
          }
        />
      </div>

      <section className={styles.headListSection}>
        <h2>Head List</h2>

        {loading ? (
          <p className={styles.message}>
            Loading Department Heads...
          </p>
        ) : error ? (
          <p className={styles.error}>{error}</p>
        ) : (
          <>
            <HeadList
              heads={filteredHeads}
              onSelect={handleSelectHead}
            />

            {heads.length > 0 && (
              <div className={styles.paginationInfo}>
                Showing {filteredHeads.length} of {totalHeads} Department Heads
              </div>
            )}

            <HeadPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>
    </div>
  );
}

export default DepartmentHead;
