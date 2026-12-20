
import { AlertCircle, UserX } from "lucide-react";

import styles from "./StudentIssueList.module.css";

const getStudentLabel = (student, index) => {
  if (typeof student === "string") {
    return student;
  }

  return (
    student?.name ||
    student?.fullName ||
    `Student ${index + 1}`
  );
};

const getStudentId = (student) => {
  if (typeof student !== "object" || student === null) {
    return "";
  }

  return (
    student.universityStudentId ||
    student.studentId ||
    ""
  );
};

function StudentIssueList({
  missingGpaStudents = [],
  inactiveStudents = [],
}) {
  const sections = [
    {
      title: "Students Missing GPA",
      description: "Students without the required GPA information.",
      students: missingGpaStudents,
      icon: AlertCircle,
      type: "warning",
    },
    {
      title: "Inactive Students",
      description: "Inactive students excluded from allocation.",
      students: inactiveStudents,
      icon: UserX,
      type: "danger",
    },
  ];

  return (
    <div className={styles.sections}>
      {sections.map((section) => {
        const Icon = section.icon;

        const students = Array.isArray(section.students)
          ? section.students
          : [];

        return (
          <section className={styles.section} key={section.title}>
            <div className={styles.header}>
              <div className={`${styles.iconWrapper} ${styles[section.type]}`}>
                <Icon size={19} />
              </div>

              <div>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
              </div>

              <span className={styles.count}>
                {students.length}
              </span>
            </div>

            {students.length === 0 ? (
              <div className={styles.empty}>
                No students in this category.
              </div>
            ) : (
              <div className={styles.studentList}>
                {students.map((student, index) => (
                  <div
                    className={styles.studentItem}
                    key={
                      student?.id ||
                      student?.universityStudentId ||
                      `${section.title}-${index}`
                    }
                  >
                    <span>
                      {getStudentLabel(student, index)}
                    </span>

                    {getStudentId(student) && (
                      <span className={styles.studentId}>
                        {getStudentId(student)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export default StudentIssueList;
