
import {
  ClipboardList,
  Clock,
  PlayCircle,
  CheckCircle2,
} from "lucide-react";

import AllocationStatCard from "../allocationStatCard/AllocationStatCard";
import styles from "./AllocationStatistics.module.css";

function AllocationStatistics({ allocationRuns = [] }) {
  const statistics = [
    {
      title: "Total Runs",
      value: allocationRuns.length,
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Pending",
      value: allocationRuns.filter((run) => run.status === "PENDING").length,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Running",
      value: allocationRuns.filter((run) => run.status === "RUNNING").length,
      icon: PlayCircle,
      color: "purple",
    },
    {
      title: "Completed",
      value: allocationRuns.filter((run) => run.status === "COMPLETED").length,
      icon: CheckCircle2,
      color: "green",
    },
  ];

  return (
    <section className={styles.statistics}>
      {statistics.map((item) => (
        <AllocationStatCard key={item.title} {...item} />
      ))}
    </section>
  );
}

export default AllocationStatistics;
