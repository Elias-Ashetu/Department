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

// Dean Management
import SchoolDeanManagement from "./Pages/admin/school/deanManagement/SchoolDeanManagement.jsx";
import SchoolDeanDetail from "./Pages/admin/components/schoolDean/deanDetail/SchoolDeanDetail.jsx";
import AssignSchoolDean from "./Pages/admin/school/assignDean/AssignSchoolDean.jsx";

// Academic Year Management
import AcademicYear from "./Pages/admin/academicYear/AcademicYear.jsx";
import CreateAcademicYear from "./Pages/admin/academicYear/createAcademicYear/CreateAcademicYear.jsx";
import AcademicYearDetails from "./Pages/admin/academicYear/academicYearDetails/AcademicYearDetails.jsx";
import EditAcademicYear from "./Pages/admin/academicYear/editAcademicYear/EditAcademicYear.jsx";

// ==========================================
// DEAN PAGES
// ==========================================
import DeanDashboard from "./Pages/dean/Dashboard/DeanDashboard.jsx";
import DepartmentConfigurations from "./Pages/dean/departmentConfigurations/DepartmentConfigurations.jsx";
import ConfigurationDetails from "./Pages/dean/departmentConfigurations/configurationDetails/ConfigurationDetails.jsx";

// ==========================================
// COORDINATOR PAGES
// ==========================================
import CoordinatorDashboard from "./Pages/coordinator/dashboard/CoordinatorDashboard.jsx";
import StudentManagement from "./Pages/coordinator/students/studentManagement/StudentManagement.jsx";
import StudentRegistration from "./Pages/coordinator/students/studentRegistration/StudentRegistration.jsx";
import StudentDetails from "./Pages/coordinator/students/studentDetails/StudentDetails.jsx";
import BulkRegistration from "./Pages/coordinator/students/bulkRegistration/BulkRegistration.jsx";

import StudentEdit from "./Pages/coordinator/students/studentEdit/StudentEdit.jsx";
import AllocationRuns from "./Pages/coordinator/allocationRuns/AllocationRuns.jsx";
import AllocationRunDetails from "./Pages/coordinator/allocationRunDetails/AllocationRunDetails.jsx";
import AllocationExecutionResults from "./Pages/coordinator/allocationRunResults/AllocationExecutionResults.jsx";
import AllocationAdjustments from"./Pages/coordinator/allocationRunResults/allocationAdjustment/AllocationAdjustments.jsx";
import AllocationDetails from "./Pages/coordinator/allocationRunResults/allocationAdjustment/AllocationDetails.jsx";
import StudentAdjustmentHistory from "./Pages/coordinator/allocationRunResults/allocationAdjustment/StudentAdjustmentHistory.jsx";
import AllocationSubmissions from "./Pages/coordinator/allocationSubmissions/allocationSubmissions/AllocationSubmissions.jsx";
import SubmissionDetails from "./Pages/coordinator/allocationSubmissions/submissionDetails/SubmissionDetails.jsx";
import StudentPreferences from "./Pages/coordinator/studentPreferences/StudentPreferences.jsx";
import AllocationWorkflow from "./Pages/coordinator/allocationWorkflow/AllocationWorkflow.jsx";
import DepartmentConfig from "./Pages/coordinator/allocationWorkflow/departmentConfig/DepartmentConfig.jsx";
import FailedAllocationRuns from "./Pages/coordinator/allocationWorkflow/failedRuns/FailedAllocationRuns.jsx";
import SubmissionOverview from "./Pages/coordinator/allocationWorkflow/submissionOverview/SubmissionOverview.jsx";
import PublicationHistory from "./Pages/coordinator/allocationWorkflow/publicationHistory/PublicationHistory.jsx";
import AllocationStatistics from "./Pages/coordinator/allocationWorkflow/allocationStatistics/AllocationStatistics.jsx";
import BulkImportDetails from "./Pages/coordinator/students/bulkRegistration/bulkImportDetails/BulkImportDetails.jsx";
import BulkGpaImport from "./Pages/coordinator/academicRecords/bulkGpaImport/BulkGpaImport.jsx";
import BulkGpaImportDetails from "./Pages/coordinator/academicRecords/bulkGpaImportDetails/BulkGpaImportDetails.jsx";
import StudentAcademicResults from "./Pages/coordinator/academicRecords/studentAcademicResults/StudentAcademicResults.jsx";
import StudentAcademicRecordDetails from "./Pages/coordinator/academicRecords/studentAcademicRecordDetails/StudentAcademicRecordDetails.jsx";
// ==========================================
// DEPARTMENT HEAD PAGES
// ==========================================
import DepartmentHeadDashboard from "./Pages/departmentHead/Dashboard/DepartmentHeadDashboard.jsx";
import MyConfigurations from "./Pages/departmentHead/departmentConfiguration/myConfigurations/MyConfigurations.jsx";
import DepartmentConfiguration from "./Pages/departmentHead/departmentConfiguration/DepartmentConfiguration.jsx";
import ConfigurationDetailsPage from "./Pages/departmentHead/departmentConfiguration/configurationDetails/ConfigurationDetailsPage.jsx";
import AllocationResults from "./Pages/dean/allocationResults/AllocationResults.jsx";
import DepartmentAllocationResults from "./Pages/dean/allocationResults/departmentResults/DepartmentAllocationResults.jsx";
// ==========================================
// SCIENTIFIC DIRECTOR PAGES
// ==========================================
import ScientificDirectorDashboard from "./Pages/scientificDirector/Dashboard/ScientificDirectorDashboard.jsx";
import SelectionPeriod from "./Pages/scientificDirector/selectionPeriod/SelectionPeriod.jsx";
import CreateSelectionPeriod from "./Pages/scientificDirector/createSelectionPeriod/CreateSelectionPeriod.jsx";
import SelectionPeriodDetails from "./Pages/scientificDirector/selectionPeriodDetails/SelectionPeriodDetails.jsx";
import EditSelectionPeriod from "./Pages/scientificDirector/editSelectionPeriod/EditSelectionPeriod.jsx";
import AllocationSubmission from "./Pages/scientificDirector/allocationSubmissions/AllocationSubmissions.jsx";
import AllocationSubmissionDetails from "./Pages/scientificDirector/allocationSubmissions/AllocationSubmissionDetails";
import AllocationReviewHistory from "./Pages/scientificDirector/allocationReviewHistory/AllocationReviewHistory";
import FinalAllocations from "./Pages/scientificDirector/finalAllocations/FinalAllocations";
import FinalAllocationVersionDetails from "./Pages/scientificDirector/finalAllocations/FinalAllocationVersionDetails";
import DepartmentReportsOverview from "./Pages/scientificDirector/departmentReports/DepartmentReportsOverview.jsx";
import DepartmentAllocationReport from "./Pages/scientificDirector/departmentReports/departmentReportsOverview/DepartmentAllocationReport.jsx";
import DepartmentCapacityReport from "./Pages/scientificDirector/departmentReports/departmentCapacityReport/DepartmentCapacityReport.jsx";
import DepartmentDetailReport from "./Pages/scientificDirector/departmentReports/departmentDetailReport/DepartmentDetailReport.jsx";
// Scoring Configuration
import ScoringConfiguration from "./Pages/scientificDirector/scoringConfiguration/ScoringConfiguration.jsx";
import CreateScoringConfig from "./Pages/scientificDirector/scoringConfiguration/createScoringConfig/CreateScoringConfig.jsx";
import ScoringConfigDetails from "./Pages/scientificDirector/scoringConfiguration/scoringConfigDetails/ScoringConfigDetails.jsx";
import UpdateScoringConfig from "./Pages/scientificDirector/scoringConfiguration/updateScoringConfig/UpdateScoringConfig.jsx";
import ScoringConfigSummary from "./Pages/scientificDirector/scoringConfiguration/scoringConfigSummary/ScoringConfigSummary.jsx";

// ==========================================
// STUDENT PAGES
// ==========================================
import StudentDashboard from "./Pages/student/Dashboard/StudentDashboard.jsx";
import SubmitPreferences from "./Pages/student/myPreferences/SubmitPreferences.jsx";
import SubmittedPreferences from "./Pages/student/myPreferences/submittedPreferences/SubmittedPreferences.jsx";
import PreferenceHistory from "./Pages/student/myPreferences/preferenceHistory/PreferenceHistory.jsx";
import LatePreferenceRequest from "./Pages/student/myPreferences/latePreferenceRequest/LatePreferenceRequest.jsx";
import PlacementResult from "./Pages/student/myPreferences/placementResult/PlacementResult.jsx";

// ==========================================
// APP ROUTES
// ==========================================
export function App() {
  return (
    <Routes>
      {/* AUTHENTICATION */}
      <Route path="/login" element={<Login />} />

      {/* PUBLIC ROUTES */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/departments/:id" element={<DepartmentDetails />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/about" element={<About />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />

          <Route path="users" element={<UserManagement />} />
          <Route path="users/create" element={<CreateUser />} />
          <Route path="users/created" element={<GeneratedPassword />} />
          <Route
            path="users/:id/password-reset"
            element={<PasswordResetSuccess />}
          />
          <Route path="users/:id" element={<UserDetails />} />
          <Route path="users/:id/edit" element={<EditUser />} />

          <Route path="departments" element={<DepartmentManagement />} />
          <Route path="departments/heads/:userId" element={<HeadDetails />} />
          <Route path="departments/heads/assign" element={<AssignHead />} />

          <Route path="campuses" element={<CampusManagement />} />
          <Route path="regions" element={<RegionManagement />} />
          <Route path="schools" element={<SchoolManagement />} />

          <Route path="school-deans" element={<SchoolDeanManagement />} />
          <Route path="school-deans/:id" element={<SchoolDeanDetail />} />
          <Route
            path="school-deans/:id/assign"
            element={<AssignSchoolDean />}
          />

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

      {/* DEAN ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.DEAN]} />}>
        <Route path="/dean" element={<DeanLayout />}>
          <Route path="dashboard" element={<DeanDashboard />} />
          <Route
            path="department-configurations"
            element={<DepartmentConfigurations />}
          />
          <Route
            path="department-configurations/:id"
            element={<ConfigurationDetails />}
          />
          <Route path="allocation-results" element={<AllocationResults />} />
          <Route
            path="allocation-results/departments/:departmentId"
            element={<DepartmentAllocationResults />}
          />
        </Route>
      </Route>

      {/* COORDINATOR ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.COORDINATOR]} />}>
        <Route path="/coordinator" element={<CoordinatorLayout />}>
          <Route path="dashboard" element={<CoordinatorDashboard />} />

          {/* Student Management */}
          <Route path="students" element={<StudentManagement />} />
          <Route path="students/new" element={<StudentRegistration />} />
          <Route path="students/register" element={<StudentRegistration />} />
          <Route path="students/bulk-register" element={<BulkRegistration />} />
          <Route
            path="students/bulk-register/:batchId"
            element={<BulkImportDetails />}
          />

          <Route
            path="students/:universityStudentId/edit"
            element={<StudentEdit />}
          />
          <Route
            path="students/:universityStudentId"
            element={<StudentDetails />}
          />

          {/* Bulk GPA Import */}
          <Route
            path="academic-records/bulk-gpa-import"
            element={<BulkGpaImport />}
          />

          <Route
            path="academic-records/bulk-gpa-import/:batchId"
            element={<BulkGpaImportDetails />}
          />
          {/* Allocation Management */}
          <Route path="allocation-runs" element={<AllocationRuns />} />
          <Route
            path="allocation-runs/:runId"
            element={<AllocationRunDetails />}
          />
          <Route
            path="allocation-runs/:runId/results"
            element={<AllocationExecutionResults />}
          />
          <Route
  path="/coordinator/allocation-runs/:runId/adjustments"
  element={<AllocationAdjustments />}
/>
<Route
  path="/coordinator/allocation-adjustments/:runId/students/:studentId/history"
  element={<StudentAdjustmentHistory />}
/>
<Route
  path="/coordinator/allocation-adjustments/:runId/students/:studentId"
  element={<AllocationDetails />}
/>
          <Route
            path="allocation-submissions"
            element={<AllocationSubmissions />}
          />
          <Route
            path="allocation-submissions/:submissionId"
            element={<SubmissionDetails />}
          />

          {/* Student Preferences */}
          <Route path="student-preferences" element={<StudentPreferences />} />

          {/* Allocation Workflow */}
          <Route path="allocation-workflow" element={<AllocationWorkflow />} />
          <Route
            path="allocation-workflow/department-configurations"
            element={<DepartmentConfig />}
          />
          <Route
            path="allocation-workflow/failed-runs"
            element={<FailedAllocationRuns />}
          />
          <Route
            path="allocation-workflow/submissions"
            element={<SubmissionOverview />}
          />
          <Route
            path="allocation-workflow/publication-history"
            element={<PublicationHistory />}
          />
          <Route
            path="allocation-statistics"
            element={<AllocationStatistics />}
          />
          <Route
            path="academic-records/student-results"
            element={<StudentAcademicResults />}
          />

          <Route
            path="academic-records/student-results/:id"
            element={<StudentAcademicRecordDetails />}
          />
        </Route>
      </Route>

      {/* DEPARTMENT HEAD ROUTES */}
      <Route
        element={<ProtectedRoute allowedRoles={[ROLES.DEPARTMENT_HEAD]} />}
      >
        <Route path="/department-head" element={<DepartmentHeadLayout />}>
          <Route path="dashboard" element={<DepartmentHeadDashboard />} />

          <Route
            path="department-configurations"
            element={<MyConfigurations />}
          />
          <Route
            path="department-configurations/create"
            element={<DepartmentConfiguration initialView="create" />}
          />
          <Route
            path="department-configurations/:id"
            element={<ConfigurationDetailsPage />}
          />
        </Route>
      </Route>

      {/* SCIENTIFIC DIRECTOR ROUTES */}
      <Route
        element={<ProtectedRoute allowedRoles={[ROLES.SCIENTIFIC_DIRECTOR]} />}
      >
        <Route
          path="/scientific-director"
          element={<ScientificDirectorLayout />}
        >
          <Route path="dashboard" element={<ScientificDirectorDashboard />} />
          <Route path="selection-periods" element={<SelectionPeriod />} />
          <Route
            path="selection-periods/create"
            element={<CreateSelectionPeriod />}
          />
          <Route
            path="selection-periods/:id"
            element={<SelectionPeriodDetails />}
          />
          <Route
            path="selection-periods/:id/edit"
            element={<EditSelectionPeriod />}
          />

          <Route
            path="allocation-submissions"
            element={<AllocationSubmission />}
          />
          <Route
            path="allocation-submissions/:submissionId"
            element={<AllocationSubmissionDetails />}
          />
          <Route
            path="allocation-review-history"
            element={<AllocationReviewHistory />}
          />
          <Route path="final-allocations" element={<FinalAllocations />} />
          <Route
            path="final-allocations/:versionId"
            element={<FinalAllocationVersionDetails />}
          />

          {/* Scoring Configuration */}
          <Route
            path="scoring-configurations"
            element={<ScoringConfiguration />}
          />
          <Route
            path="scoring-configurations/create"
            element={<CreateScoringConfig />}
          />
          <Route
            path="scoring-configurations/summary"
            element={<ScoringConfigSummary />}
          />
          <Route
            path="scoring-configurations/:selectionPeriodId"
            element={<ScoringConfigDetails />}
          />
          <Route
            path="scoring-configurations/:selectionPeriodId/edit"
            element={<UpdateScoringConfig />}
          />
          <Route
            path="scoring-configurations/:selectionPeriodId/summary"
            element={<ScoringConfigSummary />}
          />
          <Route
            path="department-reports"
            element={<DepartmentReportsOverview />}
          />
          <Route
            path="department-reports/allocation"
            element={<DepartmentAllocationReport />}
          />
          <Route
            path="department-reports/capacity"
            element={<DepartmentCapacityReport />}
          />
          <Route
            path="department-reports/department/:departmentId"
            element={<DepartmentDetailReport />}
          />
        </Route>
      </Route>

      {/* STUDENT ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route path="dashboard" element={<StudentDashboard />} />

          <Route path="my-preferences" element={<SubmitPreferences />} />
          <Route
            path="my-preferences/submitted"
            element={<SubmittedPreferences />}
          />
          <Route
            path="my-preferences/history"
            element={<PreferenceHistory />}
          />
          <Route
            path="my-preferences/late-request"
            element={<LatePreferenceRequest />}
          />
          <Route path="placement-result" element={<PlacementResult />} />
        </Route>
      </Route>
    </Routes>
  );
}
