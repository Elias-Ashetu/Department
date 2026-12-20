
import {
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import styles from "./ExecutionSummary.module.css";

function AllocationExecutionSummary({ summary = {} }) {
  const statistics = [
    {
      label: "Total Results",
      value: summary.totalResults ?? 0,
      icon: ClipboardList,
      color: "blue",
    },
    {
      label: "Allocated Students",
      value: summary.allocatedStudents ?? 0,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Unallocated Students",
      value: summary.unallocatedStudents ?? 0,
      icon: AlertTriangle,
      color: "orange",
    },
  ];

  return (
    <section className={styles.grid}>
      {statistics.map((item) => {
        const Icon = item.icon;

        return (
          <div className={styles.card} key={item.label}>
            <div className={`${styles.iconWrapper} ${styles[item.color]}`}>
              <Icon size={20} />
            </div>

            <div className={styles.cardContent}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default AllocationExecutionSummary;
