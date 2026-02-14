
import React from 'react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import AdvisorDashboard from './pages/advisor/AdvisorDashboard';
import KaprodiDashboard from './pages/kaprodi/KaprodiDashboard';
import AcademicDashboard from './pages/academic/AcademicDashboard';
import MainLayout from './components/MainLayout';
import KRSFillingPage from './pages/student/KRSFillingPage';
import KRSResultPage from './pages/student/KRSResultPage';
import ApprovalListPage from './pages/advisor/ApprovalListPage';
import ApprovalDetailPage from './pages/advisor/ApprovalDetailPage';
import ValidationListPage from './pages/kaprodi/ValidationListPage';
import ValidationDetailPage from './pages/kaprodi/ValidationDetailPage';
import ManageCoursesPage from './pages/academic/ManageCoursesPage';
import ManageStudentsPage from './pages/academic/ManageStudentsPage';
import ManageLecturersPage from './pages/academic/ManageLecturersPage';
import SettingsPage from './pages/academic/SettingsPage';
import MonitoringKRSPage from './pages/academic/MonitoringKRSPage';
import { UserRole } from './types';
import ProfilePage from './pages/student/ProfilePage';
import AcademicHistoryPage from './pages/student/AcademicHistoryPage';
import PaymentPage from './pages/student/PaymentPage';
import AdviseeListPage from './pages/advisor/AdviseeListPage';
import ReportsPage from './pages/kaprodi/ReportsPage';
import FinancePage from './pages/academic/FinancePage';
import SchedulePage from './pages/student/SchedulePage';
import ManageSchedulePage from './pages/academic/ManageSchedulePage';
import LandingPage from './pages/public/LandingPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
};

const PublicRoutes: React.FC = () => (
  <ReactRouterDOM.Routes>
    <ReactRouterDOM.Route path="/login" element={<LoginPage />} />
    <ReactRouterDOM.Route path="/register" element={<RegisterPage />} />
    <ReactRouterDOM.Route path="/" element={<LandingPage />} />
    <ReactRouterDOM.Route path="*" element={<ReactRouterDOM.Navigate to="/" />} />
  </ReactRouterDOM.Routes>
);

const ProtectedAppRoutes: React.FC = () => (
  <ReactRouterDOM.Routes>
    <ReactRouterDOM.Route path="/" element={<MainLayout />} >
      {/* Default routes based on role */}
      <ReactRouterDOM.Route index element={<RoleBasedRedirect />} />

      {/* Student Routes */}
      <ReactRouterDOM.Route path="student/dashboard" element={<ProtectedRoute roles={[UserRole.STUDENT]}><StudentDashboard /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="student/krs/fill" element={<ProtectedRoute roles={[UserRole.STUDENT]}><KRSFillingPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="student/krs/result" element={<ProtectedRoute roles={[UserRole.STUDENT]}><KRSResultPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="student/schedule" element={<ProtectedRoute roles={[UserRole.STUDENT]}><SchedulePage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="student/academic-history" element={<ProtectedRoute roles={[UserRole.STUDENT]}><AcademicHistoryPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="student/payment" element={<ProtectedRoute roles={[UserRole.STUDENT]}><PaymentPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="student/profile" element={<ProtectedRoute roles={[UserRole.STUDENT]}><ProfilePage /></ProtectedRoute>} />

      {/* Advisor Routes */}
      <ReactRouterDOM.Route path="advisor/dashboard" element={<ProtectedRoute roles={[UserRole.ADVISOR]}><AdvisorDashboard /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="advisor/approvals" element={<ProtectedRoute roles={[UserRole.ADVISOR]}><ApprovalListPage view="pending" /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="advisor/approvals-history" element={<ProtectedRoute roles={[UserRole.ADVISOR]}><ApprovalListPage view="completed" /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="advisor/approvals/:studentId" element={<ProtectedRoute roles={[UserRole.ADVISOR]}><ApprovalDetailPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="advisor/advisees" element={<ProtectedRoute roles={[UserRole.ADVISOR]}><AdviseeListPage /></ProtectedRoute>} />
      
      {/* Kaprodi Routes */}
      <ReactRouterDOM.Route path="kaprodi/dashboard" element={<ProtectedRoute roles={[UserRole.KAPRODI]}><KaprodiDashboard /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="kaprodi/validations" element={<ProtectedRoute roles={[UserRole.KAPRODI]}><ValidationListPage view="pending" /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="kaprodi/validations-history" element={<ProtectedRoute roles={[UserRole.KAPRODI]}><ValidationListPage view="completed" /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="kaprodi/validations/:studentId" element={<ProtectedRoute roles={[UserRole.KAPRODI]}><ValidationDetailPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="kaprodi/reports" element={<ProtectedRoute roles={[UserRole.KAPRODI]}><ReportsPage /></ProtectedRoute>} />

      {/* Academic Routes */}
      <ReactRouterDOM.Route path="academic/dashboard" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><AcademicDashboard /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/mahasiswa" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><ManageStudentsPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/dosen" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><ManageLecturersPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/courses" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><ManageCoursesPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/schedule" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><ManageSchedulePage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/monitoring" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><MonitoringKRSPage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/finance" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><FinancePage /></ProtectedRoute>} />
      <ReactRouterDOM.Route path="academic/settings" element={<ProtectedRoute roles={[UserRole.ACADEMIC]}><SettingsPage /></ProtectedRoute>} />
    </ReactRouterDOM.Route>

    {/* Redirects for logged-in users trying to access public pages */}
    <ReactRouterDOM.Route path="/login" element={<ReactRouterDOM.Navigate to="/" />} />
    <ReactRouterDOM.Route path="/register" element={<ReactRouterDOM.Navigate to="/" />} />
    <ReactRouterDOM.Route path="/landing" element={<ReactRouterDOM.Navigate to="/" />} />

    {/* Catch-all for logged-in users */}
    <ReactRouterDOM.Route path="*" element={<ReactRouterDOM.Navigate to="/" />} />
  </ReactRouterDOM.Routes>
);


const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-primary-50">
        <div className="text-primary-600 text-xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <ReactRouterDOM.HashRouter>
      {!user ? <PublicRoutes /> : <ProtectedAppRoutes />}
    </ReactRouterDOM.HashRouter>
  );
};

interface ProtectedRouteProps {
  // Fix: Changed JSX.Element to React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
  children: React.ReactElement;
  roles: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return <ReactRouterDOM.Navigate to="/" />;
  }
  return children;
};

const RoleBasedRedirect: React.FC = () => {
  const { user } = useAuth();
  switch (user?.role) {
    case UserRole.STUDENT:
      return <ReactRouterDOM.Navigate to="/student/dashboard" />;
    case UserRole.ADVISOR:
      return <ReactRouterDOM.Navigate to="/advisor/dashboard" />;
    case UserRole.KAPRODI:
      return <ReactRouterDOM.Navigate to="/kaprodi/dashboard" />;
    case UserRole.ACADEMIC:
      return <ReactRouterDOM.Navigate to="/academic/dashboard" />;
    default:
      return <ReactRouterDOM.Navigate to="/login" />;
  }
};

export default App;
