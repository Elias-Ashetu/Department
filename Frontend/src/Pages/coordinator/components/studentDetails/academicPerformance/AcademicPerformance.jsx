
import {
  GraduationCap,
  BookOpen,
  Award,
  TrendingUp,
} from "lucide-react";

import styles from "./AcademicPerformance.module.css";

const AcademicPerformance = ({ student }) => {
  // Academic records will be connected when the backend provides them.
  const academicRecords = student?.academicRecords || [];

  const hasRecords = academicRecords.length > 0;

  const latestRecord = hasRecords
    ? academicRecords[academicRecords.length - 1]
    : null;

  return (
    <section className={styles.section}>
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <div className={styles.headingIcon}>
          <GraduationCap size={21} />
        </div>

        <div>
          <h2>Academic Performance</h2>
          <p>Student academic records and GPA information.</p>
        </div>
      </div>

      {hasRecords ? (
        <>
          {/* Academic Summary */}
          <div className={styles.summaryGrid}>
            <div className={styles.summaryItem}>
              <BookOpen size={19} />

              <span>Recorded Semesters</span>

              <strong>{academicRecords.length}</strong>
            </div>

            <div className={styles.summaryItem}>
              <Award size={19} />

              <span>Cumulative GPA</span>

              <strong>
                {student?.cumulativeGPA ?? "Not available"}
              </strong>
            </div>

            <div className={styles.summaryItem}>
              <TrendingUp size={19} />

              <span>Latest Semester GPA</span>

              <strong>
                {latestRecord?.gpa ?? "Not available"}
              </strong>
            </div>
          </div>

          {/* Semester Records */}
          <div className={styles.recordsList}>
            <h3>Semester Records</h3>

            {academicRecords.map((record, index) => (
              <div
                className={styles.recordRow}
                key={record.id || index}
              >
                <div className={styles.recordInfo}>
                  <strong>
                    {record.semesterName || `Semester ${index + 1}`}
                  </strong>

                  <span>
                    {record.academicYear || "Academic year unavailable"}
                  </span>
                </div>

                <strong className={styles.gpa}>
                  GPA: {record.gpa ?? "N/A"}
                </strong>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Empty State */
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <GraduationCap size={24} />
          </div>

          <div>
            <h3>No academic records available</h3>

            <p>
              GPA and semester performance information will appear
              here once academic records have been imported or recorded.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default AcademicPerformance;
