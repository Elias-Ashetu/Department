
import { ClipboardList } from "lucide-react";

import styles from "./AllocationResultsTable.module.css";

const formatMethod = (method) => {
  if (!method) return "—";

  return method
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

function AllocationResultsTable({ results = [] }) {
  const validResults = Array.isArray(results)
    ? results.filter((result) => result && typeof result === "object")
    : [];

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Department</th>
            <th>Code</th>
            <th>Preference Rank</th>
            <th>Total Score</th>
            <th>Status</th>
            <th>Allocation Method</th>
            <th>Reason</th>
          </tr>
        </thead>

        <tbody>
          {validResults.length > 0 ? (
            validResults.map((result) => (
              <tr key={result.id}>
                <td className={styles.studentId}>
                  {result.student?.universityStudentId || "—"}
                </td>

                <td>
                  {result.department?.name || "Not assigned"}
                </td>

                <td>
                  {result.department?.code || "—"}
                </td>

                <td>
                  {result.preferenceRank ?? "—"}
                </td>

                <td className={styles.score}>
                  {result.totalScore ?? "—"}
                </td>

                <td>
                  <span
                    className={`${styles.status} ${
                      result.status === "ALLOCATED"
                        ? styles.allocated
                        : styles.unallocated
                    }`}
                  >
                    {result.status || "UNKNOWN"}
                  </span>
                </td>

                <td>
                  {formatMethod(result.allocationMethod)}
                </td>

                <td className={styles.reason}>
                  {result.reason || "—"}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8">
                <div className={styles.emptyState}>
                  <ClipboardList size={30} />
                  <p>No allocation results available.</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default AllocationResultsTable;
