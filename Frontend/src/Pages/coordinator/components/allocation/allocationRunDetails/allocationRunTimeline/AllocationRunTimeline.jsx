
import {
  CalendarPlus,
  PlayCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import styles from "./AllocationRunTimeline.module.css";

const formatDate = (value) => {
  if (!value) return "Not yet available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function AllocationRunTimeline({ allocationRun }) {
  if (!allocationRun) return null;

  const status = allocationRun.status;

  const events = [
    {
      title: "Allocation Run Created",
      description: "The allocation run was created.",
      date: allocationRun.createdAt,
      icon: CalendarPlus,
      completed: Boolean(allocationRun.createdAt),
    },
    {
      title: "Allocation Execution Started",
      description: "The allocation processing started.",
      date: allocationRun.startedAt,
      icon: PlayCircle,
      completed: Boolean(allocationRun.startedAt),
    },
    {
      title:
        status === "FAILED"
          ? "Allocation Execution Failed"
          : "Allocation Execution Completed",
      description:
        status === "FAILED"
          ? "The allocation execution did not complete successfully."
          : "The allocation execution finished successfully.",
      date: allocationRun.completedAt,
      icon: status === "FAILED" ? AlertCircle : CheckCircle2,
      completed: Boolean(allocationRun.completedAt),
      failed: status === "FAILED",
    },
  ];

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <h2>Allocation Run Timeline</h2>
        <p>Track the progress of this allocation run.</p>
      </div>

      <div className={styles.timeline}>
        {events.map((event, index) => {
          const Icon = event.icon;

          return (
            <div
              className={styles.timelineItem}
              key={event.title}
            >
              <div className={styles.timelineIndicator}>
                <div
                  className={`${styles.timelineIcon} ${
                    event.failed
                      ? styles.failed
                      : event.completed
                        ? styles.completed
                        : styles.pending
                  }`}
                >
                  <Icon size={18} />
                </div>

                {index !== events.length - 1 && (
                  <div
                    className={`${styles.timelineLine} ${
                      events[index + 1].completed
                        ? styles.lineCompleted
                        : ""
                    }`}
                  />
                )}
              </div>

              <div className={styles.eventContent}>
                <div className={styles.eventHeader}>
                  <h3>{event.title}</h3>
                  <span>
                    {formatDate(event.date)}
                  </span>
                </div>

                <p>{event.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default AllocationRunTimeline;
