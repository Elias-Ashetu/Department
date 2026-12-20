
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Pencil,
} from "lucide-react";

import {
  getStudentById,
  updateStudentStatus,
} from "../../../../services/coordinator/coordinatorServices";

import StudentProfileHeader from
  "../../components/studentDetails/studentProfileHeader/StudentProfileHeader";

import StudentPersonalInformation from
  "../../components/studentDetails/studentPersonalInformation/StudentPersonalInformation";

import StudentPlacementInformation from
  "../../components/studentDetails/studentPlacementInformation/StudentPlacementInformation";

import AcademicPerformance from
  "../../components/studentDetails/academicPerformance/AcademicPerformance";

import AccountInformation from
  "../../components/studentDetails/accountInformation/AccountInformation";

import TemporaryPassword from
  "../../components/studentDetails/temporaryPassword/TemporaryPassword";

import StudentAccountStatus from
  "../../components/studentDetails/studentAccountStatus/StudentAccountStatus";

import RecordInformation from
  "../../components/studentDetails/recordInformation/RecordInformation";

import styles from "./StudentDetails.module.css";

const StudentDetailsPage = () => {
  const { universityStudentId } = useParams();

  // Student State
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Account Status State
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  // Fetch Student Details
  useEffect(() => {
    let isMounted = true;

    const fetchStudent = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getStudentById(universityStudentId);

        if (isMounted) {
          setStudent(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || "Failed to load student details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStudent();

    return () => {
      isMounted = false;
    };
  }, [universityStudentId]);

  // Update Student Account Status
  const handleUpdateStatus = async () => {
    const currentStatus = student.user?.isActive;

    if (typeof currentStatus !== "boolean") {
      setStatusError(
        "Account status is not available in the student data."
      );
      return;
    }

    const nextStatus = !currentStatus;

    const confirmed = window.confirm(
      nextStatus
        ? "Are you sure you want to activate this student account?"
        : "Are you sure you want to deactivate this student account? Existing sessions will be revoked."
    );

    if (!confirmed) return;

    try {
      setStatusLoading(true);
      setStatusError("");
      setStatusSuccess("");

      await updateStudentStatus(
        student.universityStudentId,
        nextStatus
      );

      const updatedStudent = await getStudentById(
        universityStudentId
      );

      setStudent(updatedStudent);

      setStatusSuccess(
        nextStatus
          ? "Student account activated successfully."
          : "Student account deactivated successfully."
      );
    } catch (err) {
      setStatusError(
        err.message || "Failed to update student account status."
      );
    } finally {
      setStatusLoading(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className={styles["student-details-page"]}>
        <p className={styles["student-details-message"]}>
          Loading student details...
        </p>
      </div>
    );
  }

  // Error State
  if (error || !student) {
    return (
      <div className={styles["student-details-page"]}>
        <Link
          to="/coordinator/students"
          className={styles["student-back-link"]}
        >
          <ArrowLeft size={18} />
          Back to Students
        </Link>

        <p className={styles["student-details-error"]}>
          {error || "Student not found."}
        </p>
      </div>
    );
  }

  const user = student.user || {};

  // Render
  return (
    <div className={styles["student-details-page"]}>
      <div className={styles["student-details-header"]}>
        <div className={styles["student-details-heading"]}>
          <Link
            to="/coordinator/students"
            className={styles["student-back-link"]}
          >
            <ArrowLeft size={18} />
            Back to Students
          </Link>

          <div>
            <h1>Student Details</h1>
            <p>
              View the student's personal, academic, and account information.
            </p>
          </div>
        </div>

        <Link
          to={`/coordinator/students/${encodeURIComponent(
            student.universityStudentId
          )}/edit`}
          className={styles["edit-student-btn"]}
        >
          <Pencil size={17} />
          Edit Student
        </Link>
      </div>

      <StudentProfileHeader student={student} />

      <StudentPersonalInformation student={student} />

      <StudentPlacementInformation student={student} />

      <AcademicPerformance student={student} />

      <AccountInformation user={user} />

      <TemporaryPassword userId={user.id} />

      <StudentAccountStatus
        user={user}
        loading={statusLoading}
        error={statusError}
        success={statusSuccess}
        onUpdateStatus={handleUpdateStatus}
      />

      <RecordInformation student={student} />
    </div>
  );
};
export default StudentDetailsPage;
