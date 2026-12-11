import { Routes, Route } from "react-router-dom";

// Public Layout
import { PublicLayout } from "./component/layout/public/PublicLayout.jsx";

// Public Pages
import { Home } from "./Pages/public/home/home.jsx";
import Departments from "./Pages/public/departments/department.jsx";
import Announcements from "./Pages/public/announcements/announcement.jsx";
import About from "./Pages/public/about/about.jsx";
import DepartmentDetails from "./Pages/public/departments/DepartmentDetails.jsx";
import Unauthorized from "./Pages/public/Unauthorized/Unauthorized.jsx";
import Login from "./Pages/public/Login/Login.jsx";

// Authentication
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import { ROLES } from "./roles/roles.js";

// Admin Layout and Pages
import AdminLayout from "./component/layout/admin/AdminLayout.jsx";
import DeanLayout from "./component/layout/dean/DeanLayout.jsx";
import CoordinatorLayout from "./component/layout/coordinator/CoordinatorLayout.jsx";

// ==========================================
// ADMIN PAGES
// ==========================================
import AdminDashboard from "./Pages/admin/AdminDashboard.jsx";
import UserManagement from "./Pages/admin/userManagement/UserManagement.jsx";
import CreateUser from "./Pages/admin/components/User/CreateUser/CreateUser.jsx";
import UserDetails from "./Pages/admin/userManagement/usersDetail/UserDetails.jsx";
import EditUser from "./Pages/admin/userManagement/editUser/EditUser.jsx";
import GeneratedPassword from "./Pages/admin/components/User/GeneratedPassword/GeneratedPassword.jsx";
import PasswordResetSuccess from "./Pages//admin/userManagement/usersDetail/PasswordResetSuccess.jsx";
 //department management pages
import HeadDetails from "./Pages/admin/departmentManagement/departmentHead/headDetails/HeadDetails.jsx";
import AssignHead from "./Pages/admin/departmentManagement/departmentHead/assignHead/AssignHead.jsx";
// campus management pages
import CampusManagement from "./Pages/admin/campusManagement/CampusManagement.jsx";
// region management pages
import RegionManagement from "./Pages/admin/region/RegionManagement.jsx";
// school management pages
import SchoolManagement from "./Pages/admin/school/SchoolManagement.jsx";
// Academic Year Management Pages
import AcademicYear from "./Pages/admin/academicYear/AcademicYear.jsx";
import CreateAcademicYear from "./Pages/admin/academicYear/createAcademicYear/CreateAcademicYear.jsx";
import AcademicYearDetails from "./Pages/admin/academicYear/academicYearDetails/AcademicYearDetails.jsx";
import EditAcademicYear from "./Pages/admin/academicYear/editAcademicYear/EditAcademicYear.jsx";
// Dean Layout and Pages
import DeanDashboard from "./Pages/dean/Dashboard/DeanDashboard.jsx";
import DepartmentManagement from "./Pages/admin/departmentManagement/DepartmentManagement.jsx";

// ==========================================
// COORDINATOR PAGES
// ==========================================

import StudentsPage from "./Pages/coordinator/students/StudentsPage.jsx";
import CoordinatorDashboard from "./Pages/coordinator/dashboard/CoordinatorDashboard.jsx";
import CreateStudentPage from "./Pages/coordinator/students/create/CreateStudentPage.jsx";
import StudentDetailsPage from "./Pages/coordinator/students/student-detail/StudentDetailsPage.jsx";
import StudentEditPage from "./Pages/coordinator/students/edit/StudentEditPage.jsx";

export function App() {
  return (
    <Routes>
      {/* ======================================
           AUTHENTICATION ROUTES
      ====================================== */}
      <Route path="/login" element={<Login />} />

      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/departments/:id" element={<DepartmentDetails />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/about" element={<About />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
           <Route path="users/create" element={<CreateUser />} />
           <Route path="users/created" element={<GeneratedPassword />} />
           <Route path="users/:id/password-reset" element={<PasswordResetSuccess />} />
          <Route path="users/:id" element={<UserDetails />} />
          <Route path="users/:id/edit" element={<EditUser />} />
          <Route path="departments" element={<DepartmentManagement />} />
          <Route path="departments/heads/:userId" element={<HeadDetails />} />
          <Route path="departments/heads/assign" element={<AssignHead />} />
          <Route path="campuses" element={<CampusManagement />} />
          <Route path="regions" element={<RegionManagement />} />
          <Route path="schools" element={<SchoolManagement />} />
          <Route path="academic-years" element={<AcademicYear />} />
          <Route path="academic-years/create" element={<CreateAcademicYear />} />
          <Route path="academic-years/:id" element={<AcademicYearDetails />} />
          <Route path="academic-years/:id/edit" element={<EditAcademicYear />} />
        </Route>
      </Route>
      
      {/* Dean Routes */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.DEAN]} />}>
        <Route path="/dean" element={<DeanLayout />}>
          <Route path="dashboard" element={<DeanDashboard />} />
        </Route>
      </Route>

      {/* ======================================
          PROTECTED COORDINATOR ROUTES
      ====================================== */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.COORDINATOR]} />}>
        <Route path="/coordinator" element={<CoordinatorLayout />}>
          <Route path="dashboard" element={<CoordinatorDashboard />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="students/new" element={<CreateStudentPage />} />
          <Route
            path="students/:universityStudentId"
            element={<StudentDetailsPage />}
          />
          <Route
            path="students/:universityStudentId/edit"
            element={<StudentEditPage />}
          />
        </Route>
      </Route>

      {/* ======================================
           PUBLIC ROUTES
      ====================================== */}
      <Route element={<PublicLayout />}>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Departments */}
        <Route path="/departments" element={<Departments />} />

        {/* Announcements */}
        <Route path="/announcements" element={<Announcements />} />

        {/* About */}
        <Route path="/about" element={<About />} />
        {/* Unauthorized Page */}
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>
    </Routes>
  );
}
