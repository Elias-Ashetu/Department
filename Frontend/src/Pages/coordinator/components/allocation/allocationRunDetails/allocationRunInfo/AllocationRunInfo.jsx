
import { ClipboardList, UserRound, CalendarDays, Cpu } from "lucide-react";
import AllocationRunStatus from "../../allocationRuns/allocationRunStatus/AllocationRunStatus";

import styles from "./AllocationRunInfo.module.css";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function AllocationRunInformation({ allocationRun }) {
  if (!allocationRun) return null;

  const information = [
    {
      label: "Run Number",
      value: allocationRun.runNumber
        ? `#${allocationRun.runNumber}`
        : "—",
      icon: ClipboardList,
    },
    {
      label: "Algorithm Version",
      value: allocationRun.algorithmVersion || "—",
      icon: Cpu,
    },
    {
      label: "Created By",
      value:
        typeof allocationRun.createdBy === "object"
          ? allocationRun.createdBy?.name || "—"
          : allocationRun.creator?.name || "—",
      icon: UserRound,
    },
    {
      label: "Created Date",
      value: formatDate(allocationRun.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Started At",
      value: formatDate(allocationRun.startedAt),
      icon: CalendarDays,
    },
    {
      label: "Completed At",
      value: formatDate(allocationRun.completedAt),
      icon: CalendarDays,
    },
  ];

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>Allocation Run Information</h2>
          <p>General information about this allocation run.</p>
        </div>

        <AllocationRunStatus status={allocationRun.status} />
      </div>

      <div className={styles.informationGrid}>
        {information.map((item) => {
          const Icon = item.icon;

          return (
            <div className={styles.informationItem} key={item.label}>
              <div className={styles.iconWrapper}>
                <Icon size={19} />
              </div>

              <div className={styles.informationContent}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {allocationRun.failureReason && (
        <div className={styles.failureReason}>
          <strong>Failure Reason</strong>
          <p>{allocationRun.failureReason}</p>
        </div>
      )}
    </section>
  );
}

export default AllocationRunInformation;
