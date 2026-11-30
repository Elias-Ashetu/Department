import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getDepartmentHeads } from "../../../services/dean/departmentHeadService.js";

import HeadFilter from "../components/departmentHead/headFilter/HeadFilter.jsx";
import HeadList from "../components/departmentHead/headList/HeadList.jsx";
import HeadPagination from "./headPagination/HeadPagination.jsx";

import styles from "./departmentHead.module.css";

function DepartmentHeads() {
  const navigate = useNavigate();

  const [heads, setHeads] = useState([]);
  const [status, setStatus] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("ALL");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalHeads, setTotalHeads] = useState(0);
  const pageSize = 10;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Department Heads for the current page
  useEffect(() => {
    const fetchHeads = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getDepartmentHeads({
          page: currentPage,
          limit: pageSize,
        });

        const responseData = result.data;

        setHeads(responseData?.data || []);

        setCurrentPage(
          responseData?.pagination?.currentPage || currentPage
        );

        setTotalPages(
          responseData?.pagination?.totalPage || 1
        );

        setTotalHeads(
          responseData?.pagination?.total || 0
        );
      } catch (err) {
        setError(
          err.message || "Failed to load Department Heads."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHeads();
  }, [currentPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [status, assignmentFilter]);

  // Apply filters to the currently loaded page
  const filteredHeads = heads.filter((head) => {
    const assignments = head.departmentHeadAssignments || [];

    const hasActiveAssignment = assignments.some(
      (item) => item.status === "ACTIVE"
    );

    const hasEndedAssignment = assignments.some(
      (item) => item.status === "ENDED"
    );

    if (status === "ACTIVE" && !hasActiveAssignment) {
      return false;
    }

    if (status === "ENDED" && !hasEndedAssignment) {
      return false;
    }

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

  // Navigate using Department Head USER ID
  const handleSelectHead = (userId, head) => {
    navigate(`/dean/department-heads/${userId}`, {
      state: { head },
    });
  };

  // Change page
  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);
  };

  return (
    <div className={styles.departmentHeadsPage}>
      <div className={styles.pageHeader}>
        <h1>Department Heads</h1>
      </div>

      <div className={styles.toolbar}>
        <HeadFilter
          status={status}
          onStatusChange={setStatus}
          assignmentFilter={assignmentFilter}
          onAssignmentFilterChange={setAssignmentFilter}
          onCreate={() =>
            navigate("/dean/department-heads/create")
          }
          onAssign={() =>
            navigate("/dean/department-heads/assign")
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
                Showing {heads.length} of {totalHeads} Department Heads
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

export default DepartmentHeads;