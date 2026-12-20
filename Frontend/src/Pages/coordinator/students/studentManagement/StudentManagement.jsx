import { Link } from "react-router-dom";
import { Plus, Users, Check, Calendar, ShieldOff } from "lucide-react";
import StudentStatCard from "../../components/studentRecords/studentStatCard/StudentStatCard";
import StudentSearchFilter from "../../components/studentRecords/studentFilters/StudentFilters";
import StudentsList from "../../components/studentRecords/studentsList/StudentsList";
import { useEffect, useState } from "react";
import "./StudentManagement.css";
import {
  getActiveStudents,
  getCurrentAcademicYear,
  getInactiveStudents,
  getStudents,
  getStudentsTotal,
} from "../../../../services/coordinator/coordinatorServices";


const StudentsPage = () => {
  const [totalStudents, setTotalStudents] = useState(0);
  const [academicYear, setAcademicYear] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [gender, setGender] = useState("");
  const [regionId, setRegionId] = useState("");

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [studentsError, setStudentsError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [page, setPage] = useState(1);

  useEffect(() => {
    async function fetchTotalStudents() {
      try {
        const totalStudentResult = await getStudentsTotal();
        setTotalStudents(totalStudentResult);
        const currentAcademicYear = getCurrentAcademicYear();

        setAcademicYear(currentAcademicYear.name);
      } catch (error) {
        console.error(error);
      }
    }

    fetchTotalStudents();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchStudents();
    }, 350);

    return () => clearTimeout(timeout);
  }, [page, searchTerm, gender, regionId]);

  async function fetchStudents() {
    try {
      setLoadingStudents(true);
      setStudentsError("");

      const result = await getStudents({
        page,
        limit: 10,
        search: searchTerm,
        regionId,
        gender,
      });

      const studentRecords = result.data?.students ?? result.students ?? [];
      setStudents(studentRecords);

      setPagination(
        result.pagination ?? {
          page,
          limit: 10,
          total: studentRecords.length,
          totalPages: 1,
        },
      );
    } catch (error) {
      console.error("Failed to fetch students:", error);
      setStudentsError(error.message || "Failed to load students.");
    } finally {
      setLoadingStudents(false);
    }
  }

  const stats = [
    {
      label: "Total Students",
      value: totalStudents,
      icon: Users,
    },

    {
      label: "Current Enrollment Year",
      value: academicYear,
      icon: Calendar,
    },
  ];
  return (
    <div className="students-contianer">
      <div className="students-hero">
        <div className="students-hero-content">
          <h1>Students Management</h1>
          <p>View, register, and manage student records and accounts.</p>
        </div>
        <Link to={"/coordinator/students/new"} className="create-student-btn">
          <Plus size={24} /> New Student
        </Link>
      </div>

      <div className="students-stats">
        {stats.map((stat) => (
          <StudentStatCard stat={stat} key={stat.label} />
        ))}
      </div>

      <StudentSearchFilter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        gender={gender}
        setGender={setGender}
        regionId={regionId}
        setRegionId={setRegionId}
        
      />

      <StudentsList
        students={students}
        loading={loadingStudents}
        error={studentsError}
        pagination={pagination}
        page={page}
        setPage={setPage}
        onRetry={fetchStudents}
      />
    </div>
  );
};

export default StudentsPage;
