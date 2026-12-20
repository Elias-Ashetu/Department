
import AllocationRunRow from "../allocationRunRow/AllocationRunRow";
import styles from "./AllocationRunTable.module.css";

function AllocationRunTable({ allocationRuns = [], onView }) {
  const validRuns = allocationRuns.filter(
    (run) => run && typeof run === "object"
  );

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Run Number</th>
            <th>Selection Period</th>
            <th>Algorithm Version</th>
            <th>Status</th>
            <th>Created By</th>
            <th>Created Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {validRuns.map((run) => (
            <AllocationRunRow
              key={run.id}
              run={run}
              onView={() => onView(run.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AllocationRunTable;
