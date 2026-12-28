
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, History, AlertCircle } from "lucide-react";

import {
  getStudentAdjustmentHistory,
} from "../../../../services/coordinator/allocationRunService";

import styles from "./StudentAdjustmentHistory.module.css";

const StudentAdjustmentHistory = () => {
  const { runId, studentId } = useParams();
  const navigate = useNavigate();

  const [adjustmentHistory, setAdjustmentHistory] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchAdjustmentHistory = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError("");

        const response = await getStudentAdjustmentHistory(
          studentId,
          runId
        );

        if (!isMounted) return;

        setAdjustmentHistory(
          Array.isArray(response?.adjustments)
            ? response.adjustments
            : []
        );

        setHistoryTotal(response?.total || 0);
      } catch (error) {
        if (isMounted) {
          setHistoryError(
            error.message || "Failed to load student adjustment history."
          );
        }
      } finally {
        if (isMounted) {
          setHistoryLoading(false);
        }
      }
    };

    if (studentId && runId) {
      fetchAdjustmentHistory();
    } else {
      setHistoryError("Student ID or allocation run ID is missing.");
      setHistoryLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [studentId, runId]);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleString();
  };

  const getDepartmentName = (department) => {
    if (!department) return "—";

    if (typeof department === "string") {
      return department;
    }

    return (
      department.name ||
      department.departmentName ||
      department.code ||
      "—"
    );
  };

  const getActionName = (item) => {
    if (!item.oldDepartment && item.newDepartment) {
      return "Allocated";
    }

    if (item.oldDepartment && !item.newDepartment) {
      return "Unallocated";
    }

    if (item.oldDepartment && item.newDepartment) {
      return "Department Changed";
    }

    return item.action || item.actionType || "Adjustment";
  };

  return (
    <div className={styles.studentHistoryPage}>
      {/* HEADER */}
      <div className={styles.historyPageHeader}>
        <div>
          <h2>Student Adjustment History</h2>
          <p>
            View the allocation adjustment records for this student.
          </p>
        </div>

        <button
          type="button"
          className={styles.historyBackBtn}
          onClick={() =>
            navigate(
              `/coordinator/allocation-adjustments/${runId}/students/${studentId}`
            )
          }
        >
          <ArrowLeft size={17} />
          Back to Student Details
        </button>
      </div>

      {/* SUMMARY */}
      <div className={styles.historySummary}>
        <div className={styles.historySummaryCard}>
          <span>Total Adjustments</span>
          <strong>{historyTotal}</strong>
        </div>
      </div>

      {/* HISTORY CONTENT */}
      <div className={styles.historyContent}>
        <div className={styles.historySectionHeader}>
          <h3>Adjustment Records</h3>
          <span>{historyTotal} records</span>
        </div>

        {historyLoading ? (
          <div className={styles.historyMessage}>
            <Loader2 size={24} className={styles.spin} />
            <p>Loading adjustment history...</p>
          </div>
        ) : historyError ? (
          <div className={styles.historyError}>
            <AlertCircle size={20} />
            {historyError}
          </div>
        ) : adjustmentHistory.length === 0 ? (
          <div className={styles.historyEmpty}>
            <History size={35} />
            <h3>No Adjustment History</h3>
            <p>
              No allocation adjustments have been recorded for this student
              in this allocation run.
            </p>
          </div>
        ) : (
          <div className={styles.historyTableWrapper}>
            <table className={styles.historyTable}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Action</th>
                  <th>Previous Department</th>
                  <th>New Department</th>
                  <th>Reason</th>
                  <th>Adjusted By</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {adjustmentHistory.map((item, index) => (
                  <tr key={item.id || item._id || index}>
                    <td>{index + 1}</td>

                    <td>
                      <span className={styles.historyAction}>
                        {getActionName(item)}
                      </span>
                    </td>

                    <td>
                      {getDepartmentName(item.oldDepartment)}
                    </td>

                    <td>
                      {getDepartmentName(item.newDepartment)}
                    </td>

                    <td>
                      {item.reason || "No reason provided"}
                    </td>

                    <td>
                      {item.adjuster?.username ||
                        item.adjustedBy?.username ||
                        item.adjustedBy ||
                        "Unknown"}
                    </td>

                    <td>{formatDate(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAdjustmentHistory;
