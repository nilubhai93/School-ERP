import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import useInactivityLogout from './utils/useInactivityLogout';

// Protected Route Component - redirects to landing page if not authenticated, or to correct dashboard if unauthorized
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect to their appropriate dashboard based on their role
    const roleRedirects = {
      student: '/student/dashboard',
      teacher: '/teacher/dashboard',
      accountant: '/accounts/dashboard',
      admin: '/admin/dashboard',
      admission: '/admission/dashboard',
      librarian: '/library/dashboard'
    };
    return <Navigate to={roleRedirects[userRole] || '/'} replace />;
  }

  return children;
};

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';

// Student Portal
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentFees from './pages/student/StudentFees';
import StudentAttendance from './pages/student/StudentAttendance';
import SubmitGrievance from './pages/student/SubmitGrievance';
import StudentOnlineStudy from './pages/student/StudentOnlineStudy';
import StudentTimeTable from './pages/student/StudentTimeTable';
import StudentRequisition from './pages/student/StudentRequisition';
import StudentLibraryBooks from './pages/student/StudentLibraryBooks';

// Teacher Portal
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherProfile from './pages/teacher/TeacherProfile';
import TakeAttendance from './pages/teacher/TakeAttendance';
import CreateRequisition from './pages/teacher/TeacherRequisition';
import TeacherTimeTable from './pages/teacher/TeacherTimeTable';
import TeacherGrievance from './pages/teacher/TeacherGrievance';

// Accounts Portal
import AccountsDashboard from './pages/accounts/AccountsDashboard';
import FeeManagement from './pages/accounts/FeeManagement';

// Admin Portal
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import AdminFeeManagement from './pages/admin/FeeManagement';
import RequisitionApproval from './pages/admin/RequisitionApproval';
import GrievanceManagement from './pages/admin/GrievanceManagement';
import StudentManagement from './pages/admin/StudentManagement';
import TeacherManagement from './pages/admin/TeacherManagement';
import AssignTeachers from './pages/admin/RegisterTeachers';
import AdminTeacherTimeTable from './pages/admin/AdminTeacherTimeTable';
import AdminStudentTimeTable from './pages/admin/AdminStudentTimeTable';
import ManageAcademic from './pages/admin/ManageAcademic';

// Admission Portal
import AdmissionDashboard from './pages/admission/AdmissionDashboard';
import ApplicationsList from './pages/admission/ApplicationsList';
import ApplicationDetails from './pages/admission/ApplicationDetails';
import NewApplication from './pages/admission/NewApplication';
import AdmissionReports from './pages/admission/AdmissionReports';

// Library Portal
import LibraryDashboard from './pages/library/LibraryDashboard';
import BookCatalog from './pages/library/BookCatalog';
import IssueBook from './pages/library/IssueBook';
import ReturnBook from './pages/library/ReturnBook';
import IssuedBooks from './pages/library/IssuedBooks';
import OnlineStudy from './pages/library/OnlineStudy';
import AddBook from './pages/library/AddBook';
import ReturnBookHistory from './pages/library/ReturnBookHistory';

import './App.css';

function App() {
  // Auto-logout after 2 days (172800000ms) of inactivity
  useInactivityLogout(172800000);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Student Portal */}
        <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout role="student" /></ProtectedRoute>}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="fees" element={<StudentFees />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="timetable" element={<StudentTimeTable />} />
          <Route path="online-study" element={<StudentOnlineStudy />} />
          <Route path="requisition" element={<StudentRequisition />} />
          <Route path="library" element={<StudentLibraryBooks />} />
          <Route path="grievance" element={<SubmitGrievance />} />
        </Route>

        {/* Teacher Portal */}
        <Route path="/teacher" element={<ProtectedRoute allowedRoles={['teacher']}><DashboardLayout role="teacher" /></ProtectedRoute>}>
          <Route index element={<Navigate to="/teacher/dashboard" replace />} />
          <Route path="dashboard" element={<TeacherDashboard />} />
          <Route path="profile" element={<TeacherProfile />} />
          <Route path="attendance" element={<TakeAttendance />} />
          <Route path="requisition" element={<CreateRequisition />} />
          <Route path="timetable" element={<TeacherTimeTable />} />
          <Route path="grievance" element={<TeacherGrievance />} />
        </Route>

        {/* Accounts Portal */}
        <Route path="/accounts" element={<ProtectedRoute allowedRoles={['accountant']}><DashboardLayout role="accounts" /></ProtectedRoute>}>
          <Route index element={<Navigate to="/accounts/dashboard" replace />} />
          <Route path="dashboard" element={<AccountsDashboard />} />
          <Route path="fees" element={<FeeManagement />} />
        </Route>

        {/* Admin Portal */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout role="admin" /></ProtectedRoute>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="fees" element={<AdminFeeManagement />} />
          <Route path="requisitions" element={<RequisitionApproval />} />
          <Route path="grievances" element={<GrievanceManagement />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="teachers" element={<TeacherManagement />} />
          <Route path="register-teachers" element={<AssignTeachers />} />
          <Route path="teacher-timetable" element={<AdminTeacherTimeTable />} />
          <Route path="student-timetable" element={<AdminStudentTimeTable />} />
          <Route path="academic" element={<ManageAcademic />} />
        </Route>

        {/* Admission Portal */}
        <Route path="/admission" element={<ProtectedRoute allowedRoles={['admission']}><DashboardLayout role="admission" /></ProtectedRoute>}>
          <Route index element={<Navigate to="/admission/dashboard" replace />} />
          <Route path="dashboard" element={<AdmissionDashboard />} />
          <Route path="applications" element={<ApplicationsList />} />
          <Route path="applications/:id" element={<ApplicationDetails />} />
          <Route path="new-application" element={<NewApplication />} />
          <Route path="reports" element={<AdmissionReports />} />
        </Route>

        {/* Library Portal */}
        <Route path="/library" element={<ProtectedRoute allowedRoles={['librarian']}><DashboardLayout role="library" /></ProtectedRoute>}>
          <Route index element={<Navigate to="/library/dashboard" replace />} />
          <Route path="dashboard" element={<LibraryDashboard />} />
          <Route path="catalog" element={<BookCatalog />} />
          <Route path="issue" element={<IssueBook />} />
          <Route path="return" element={<ReturnBook />} />
          <Route path="issued" element={<IssuedBooks />} />
          <Route path="history" element={<ReturnBookHistory />} />
          <Route path="add-book" element={<AddBook />} />
          <Route path="online-study" element={<OnlineStudy />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
