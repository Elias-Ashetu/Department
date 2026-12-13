import { Routes, Route } from "react-router-dom";

// ==========================================
// PUBLIC LAYOUT
// ==========================================
import { PublicLayout } from "./component/layout/public/PublicLayout.jsx";

// ==========================================
// PUBLIC PAGES
// ==========================================
import { Home } from "./Pages/public/home/home.jsx";
import Departments from "./Pages/public/departments/department.jsx";
import Announcements from "./Pages/public/announcements/announcement.jsx";
import About from "./Pages/public/about/about.jsx";
import DepartmentDetails from "./Pages/public/departments/DepartmentDetails.jsx";
import Unauthorized from "./Pages/public/Unauthorized/Unauthorized.jsx";
import Login from "./Pages/public/Login/Login.jsx";

// ==========================================
// AUTHENTICATION
// ==========================================
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import { ROLES } from "./roles/roles.js";

// ==========================================
// LAYOUTS
// ==========================================
import AdminLayout from "./component/layout/admin/AdminLayout.jsx";
import DeanLayout from "./component/layout/dean/DeanLayout.jsx";
import CoordinatorLayout from "./component/layout/coordinator/CoordinatorLayout.jsx";
import DepartmentHeadLayout from "./component/layout/departmentHead/DepartmentHeads.jsx";
import ScientificDirectorLayout from "./component/layout/scientificDirector/ScientificDirector.jsx";
import StudentLayout from "./component/layout/student/StudentLayout.jsx";
// ==========================================
// ADMIN PAGES
// ==========================================
import AdminDashboard from "./Pages/admin/AdminDashboard.jsx";

// User Management
import UserManagement from "./Pages/admin/userManagement/UserManagement.jsx";
import CreateUser from "./Pages/admin/components/User/CreateUser/CreateUser.jsx";
import UserDetails from "./Pages/admin/userManagement/usersDetail/UserDetails.jsx";
import EditUser from "./Pages/admin/userManagement/editUser/EditUser.jsx";
import GeneratedPassword from "./Pages/admin/components/User/GeneratedPassword/GeneratedPassword.jsx";
import PasswordResetSuccess from "./Pages/admin/userManagement/usersDetail/PasswordResetSuccess.jsx";

// Department Management
import DepartmentManagement from "./Pages/admin/departmentManagement/DepartmentManagement.jsx";
import HeadDetails from "./Pages/admin/departmentManagement/departmentHead/headDetails/HeadDetails.jsx";
import AssignHead from "./Pages/admin/departmentManagement/departmentHead/assignHead/AssignHead.jsx";

// Campus Management
import CampusManagement from "./Pages/admin/campusManagement/CampusManagement.jsx";

// Region Management
import RegionManagement from "./Pages/admin/region/RegionManagement.jsx";

// School Management
import SchoolManagement from "./Pages/admin/school/SchoolManagement.jsx";

// Academic Year Management
import AcademicYear from "./Pages/admin/academicYear/AcademicYear.jsx";
import CreateAcademicYear from "./Pages/admin/academicYear/createAcademicYear/CreateAcademicYear.jsx";
import AcademicYearDetails from "./Pages/admin/academicYear/academicYearDetails/AcademicYearDetails.jsx";
import EditAcademicYear from "./Pages/admin/academicYear/editAcademicYear/EditAcademicYear.jsx";

// ==========================================
// DEAN PAGES
// ==========================================
import DeanDashboard from "./Pages/dean/Dashboard/DeanDashboard.jsx";

// ==========================================
// COORDINATOR PAGES
// ==========================================

// Coordinator Dashboard
import CoordinatorDashboard from "./Pages/coordinator/dashboard/CoordinatorDashboard.jsx";

// Student Management
import StudentManagement from "./Pages/coordinator/students/studentManagement/StudentManagement.jsx";

// Individual Registration
import StudentRegistration from "./Pages/coordinator/students/studentRegistration/StudentRegistration.jsx";

// Student Details
import StudentDetails from "./Pages/coordinator/students/studentDetails/StudentDetails.jsx";

// Student Edit
import StudentEdit from "./Pages/coordinator/students/studentEdit/StudentEdit.jsx";

//=========================================
// DEPARTMENT HEAD PAGES
//=========================================
import DepartmentHeadDashboard from "./Pages/departmentHead/Dashboard/DepartmentHeadDashboard";

// ==========================================
// SCIENTIFIC DIRECTOR PAGES
// ==========================================
import ScientificDirectorDashboard from "./Pages/scientificDirector/Dashboard/ScientificDirectorDashboard.jsx";

//===============================
// STUDENT PAGES
// ==============================
import StudentDashboard from "./Pages/student/Dashboard/StudentDashboard";

// ==========================================
// APP ROUTES
// ==========================================

export function App() {
  return (
    <Routes>
      {/* ======================================
          AUTHENTICATION
      ====================================== */}
      <Route path="/login" element={<Login />} />

      {/* ======================================
          PUBLIC ROUTES
      ====================================== */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/departments/:id" element={<DepartmentDetails />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/about" element={<About />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      {/* ======================================
          ADMIN ROUTES
      ====================================== */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />

          {/* Users */}
          <Route path="users" element={<UserManagement />} />
          <Route path="users/create" element={<CreateUser />} />
          <Route path="users/created" element={<GeneratedPassword />} />
          <Route
            path="users/:id/password-reset"
            element={<PasswordResetSuccess />}
          />
          <Route path="users/:id" element={<UserDetails />} />
          <Route path="users/:id/edit" element={<EditUser />} />

          {/* Departments */}
          <Route path="departments" element={<DepartmentManagement />} />
          <Route path="departments/heads/:userId" element={<HeadDetails />} />
          <Route path="departments/heads/assign" element={<AssignHead />} />

          {/* Campuses */}
          <Route path="campuses" element={<CampusManagement />} />

          {/* Regions */}
          <Route path="regions" element={<RegionManagement />} />

          {/* Schools */}
          <Route path="schools" element={<SchoolManagement />} />

          {/* Academic Years */}
          <Route path="academic-years" element={<AcademicYear />} />
          <Route
            path="academic-years/create"
            element={<CreateAcademicYear />}
          />
          <Route path="academic-years/:id" element={<AcademicYearDetails />} />
          <Route
            path="academic-years/:id/edit"
            element={<EditAcademicYear />}
          />
        </Route>
      </Route>

      {/* ======================================
          DEAN ROUTES
      ====================================== */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.DEAN]} />}>
        <Route path="/dean" element={<DeanLayout />}>
          <Route path="dashboard" element={<DeanDashboard />} />
        </Route>
      </Route>

      {/* ======================================
    COORDINATOR ROUTES
         ===================================== */}

      <Route element={<ProtectedRoute allowedRoles={[ROLES.COORDINATOR]} />}>
        <Route path="/coordinator" element={<CoordinatorLayout />}>
          {/* Dashboard */}
          <Route path="dashboard" element={<CoordinatorDashboard />} />

          {/* ========================
        STUDENT MANAGEMENT
    ================================ */}

          {/* Student Records */}
          <Route path="students" element={<StudentManagement />} />

          {/* Individual Registration */}
          <Route path="students/new" element={<StudentRegistration />} />

          {/* Sidebar Registration Route */}
          <Route path="students/register" element={<StudentRegistration />} />

          {/* Bulk Student Registration 
          <Route path="students/bulk-register" element={<BulkRegistration />} />

          {/* Student Editing */}
          <Route
            path="students/:universityStudentId/edit"
            element={<StudentEdit />}
          />

          {/* Student Details */}
          <Route
            path="students/:universityStudentId"
            element={<StudentDetails />}
          />

          {/* ==================================
        ACADEMIC RECORDS
    ================================== 

          <Route path="academic-records" element={<AcademicRecords />} />
*/}
          {/* Semester GPA Import 
          <Route path="academic-records/import-gpa" element={<GpaImport />} />
          */}
        </Route>
      </Route>

      {/* ======================================
    DEPARTMENT HEAD ROUTES
         ===================================== */}
      <Route
        element={<ProtectedRoute allowedRoles={[ROLES.DEPARTMENT_HEAD]} />}
      >
        <Route path="/department-head" element={<DepartmentHeadLayout />}>
          <Route path="dashboard" element={<DepartmentHeadDashboard />} />
        </Route>
      </Route>

      {/* ======================================
    SCIENTIFIC DIRECTOR ROUTES
         ===================================== */}
      <Route
        element={<ProtectedRoute allowedRoles={[ROLES.SCIENTIFIC_DIRECTOR]} />}
      >
        <Route
          path="/scientific-director"
          element={<ScientificDirectorLayout />}
        >
          <Route path="dashboard" element={<ScientificDirectorDashboard />} />
        </Route>
      </Route>

     {/* ======================================
    STUDENT ROUTES
====================================== */}

<Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
  <Route path="/student" element={<StudentLayout />}>
    <Route path="dashboard" element={<StudentDashboard />} />
  </Route>
</Route>
    </Routes>
  );
}
