import styles from "./AcademicRecordTable.module.css";

// Student name from the actual API response:
// record.student.user.name
const getStudentName = (record) => {
  return (
    record.student?.user?.name ||
    record.student?.fullName ||
    record.student?.name ||
    record.studentName ||
    "—"
  );
};

// University student ID
const getStudentId = (record) => {
  return (
    record.student?.universityStudentId ||
    record.universityStudentId ||
    record.student?.studentId ||
    "—"
  );
};

// Academic year name
const getAcademicYear = (record) => {
  return (
    record.academicYear?.name ||
    record.academicYear?.academicYear ||
    record.academicYear?.year ||
    record.academicYearName ||
    "—"
  );
};

// Format semester name
const formatSemester = (semester) => {
  if (semester === "FIRST_SEMESTER") {
    return "First Semester";
  }

  if (semester === "SECOND_SEMESTER") {
    return "Second Semester";
  }

  return semester || "—";
};

const AcademicRecordTable = ({
  records = [],
  loading = false,
  error = "",
  onView,
  onEdit,
}) => {
  if (loading) {
    return (
      <div className={styles.stateMessage}>
        Loading student academic records...
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorMessage}>
        {error}
      </div>
    );
  }

  if (!records.length) {
    return (
      <div className={styles.stateMessage}>
        No student academic records found.
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Student Name</th>
            <th>University ID</th>
            <th>Academic Year</th>
            <th>Semester</th>
            <th>Semester GPA</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {records.map((record, index) => {
            const recordId = record.id || record._id;

            return (
              <tr key={recordId || index}>
                <td className={styles.studentName}>
                  {getStudentName(record)}
                </td>

                <td>
                  {getStudentId(record)}
                </td>

                <td>
                  {getAcademicYear(record)}
                </td>

                <td>
                  {formatSemester(record.semester)}
                </td>

                <td>
                  <span className={styles.gpa}>
                    {record.semesterGPA ?? "—"}
                  </span>
                </td>

                <td>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.viewButton}
                      onClick={() => onView?.(record)}
                      disabled={!recordId}
                    >
                      View
                    </button>

                    <button
                      type="button"
                      className={styles.editButton}
                      onClick={() => onEdit?.(record)}
                      disabled={!recordId}
                    >
                      Correct GPA
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AcademicRecordTable;