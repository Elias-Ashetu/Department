
import { Link } from "react-router-dom";
import {
  Eye,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Users,
  RefreshCw,
} from "lucide-react";
import "./StudentsList.css";

const StudentsList = ({
  students = [],
  loading = false,
  error = "",
  pagination = {},
  page = 1,
  setPage,
  onRetry,
}) => {
  const total = pagination.total ?? 0;
  const limit = pagination.limit ?? 10;
  const totalPages =
    pagination.totalPages ?? Math.max(1, Math.ceil(total / limit));

  const getFullName = (student) => {
    return student.user?.name || "N/A";
  };

  const getRegionName = (student) =>
    student.region?.name || student.regionName || "N/A";

  return (
    <section className="students-list-card">
      <div className="students-list-header">
        <div>
          <h2>Student Records</h2>
          <p>
            {total} {total === 1 ? "student" : "students"} found
          </p>
        </div>

        <button
          type="button"
          className="refresh-students-btn"
          onClick={onRetry}
          disabled={loading}
          title="Refresh students"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="students-list-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      <div className="students-table-wrapper">
        <table className="students-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Full Name</th>
              <th>Gender</th>
              <th>Enrollment Year</th>
              <th>Region</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="students-table-message">
                  Loading students...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="6" className="students-table-message">
                  Unable to load student records.
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan="6" className="students-table-message">
                  <Users size={28} />
                  <strong>No students found</strong>
                  <span>Try changing your search or filters.</span>
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id}>
                  <td className="student-id-cell">
                    {student.universityStudentId || "N/A"}
                  </td>

                  <td className="student-name-cell">
                    {getFullName(student)}
                  </td>

                  <td>{student.gender || "N/A"}</td>

                  <td>{student.enrollmentYear || "N/A"}</td>

                  <td>{getRegionName(student)}</td>

                  <td>
                    <div className="student-row-actions">
                      <Link
                        to={`/coordinator/students/${student.universityStudentId}`}
                        className="student-action-btn view"
                        title="View student"
                        aria-label={`View ${getFullName(student)}`}
                      >
                        <Eye size={17} />
                      </Link>

                      <Link
                        to={`/coordinator/students/${student.universityStudentId}/edit`}
                        className="student-action-btn edit"
                        title="Edit student"
                        aria-label={`Edit ${getFullName(student)}`}
                      >
                        <Pencil size={17} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="students-pagination">
        <span>
          Page {page} of {totalPages}
        </span>

        <div className="pagination-actions">
          <button
            type="button"
            disabled={loading || page <= 1}
            onClick={() => setPage((current) => current - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            disabled={loading || page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default StudentsList;
