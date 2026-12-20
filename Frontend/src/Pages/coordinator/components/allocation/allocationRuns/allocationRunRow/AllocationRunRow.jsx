
import { Eye } from "lucide-react";
import AllocationRunStatus from "../allocationRunStatus/AllocationRunStatus";
import styles from "./AllocationRunRow.module.css";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function AllocationRunRow({ run, onView }) {
  if (!run || typeof run !== "object") {
    return null;
  }

  return (
    <tr>
      <td>
        <strong>#{run.runNumber ?? "—"}</strong>
      </td>

      <td>{run.selectionPeriod?.name || "—"}</td>

      <td>{run.algorithmVersion || "—"}</td>

      <td>
        <AllocationRunStatus status={run.status} />
      </td>

      <td>{run.creator?.name || "—"}</td>

      <td>{formatDate(run.createdAt)}</td>

      <td>
        <button
          type="button"
          className={styles.viewButton}
          onClick={() => onView?.(run.id)}
          disabled={!run.id}
        >
          <Eye size={16} />
          View
        </button>
      </td>
    </tr>
  );
}

export default AllocationRunRow;
