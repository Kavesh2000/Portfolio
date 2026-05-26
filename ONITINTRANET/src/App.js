import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';
import Navigation from './components/Navigation';
import HomePage from './pages/HomePage';
import DepartmentPage from './pages/DepartmentPage';
import Announcements from './pages/Announcements';
import Directory from './pages/Directory';
import Policies from './pages/Policies';
import ITSupport from './pages/ITSupport';


import Events from './pages/Events';
import Search from './pages/Search';
import OnboardingPage from './pages/OnboardingPage';
import InternalChat from './pages/InternalChat';
import ClearancePage from './pages/ClearancePage';
import AdminDashboard from './pages/AdminDashboard';
import HR from './pages/HR';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import EmployeeDirectoryAdmin from './pages/EmployeeDirectoryAdmin';
import AnnouncementsAdmin from './pages/AnnouncementsAdmin';
import EventsAdmin from './pages/EventsAdmin';
import DocumentsAdmin from './pages/DocumentsAdmin';
import DepartmentsAdmin from './pages/DepartmentsAdmin';
import QuickLinksAdmin from './pages/QuickLinksAdmin';
import PoliciesDocumentsAdmin from './pages/PoliciesDocumentsAdmin';
import NewsAdmin from './pages/NewsAdmin';
import BirthdaysAdmin from './pages/BirthdaysAdmin';
import LeaveHRNoticesAdmin from './pages/LeaveHRNoticesAdmin';
import DownloadsFormsAdmin from './pages/DownloadsFormsAdmin';
import OrgChartOnboardingAdmin from './pages/OrgChartOnboardingAdmin';
import AssetManagementAdmin from './pages/AssetManagementAdmin';

const departments = [
  'ICT',
  'Debt Collection',
  'Operations',
  'Customer Service',
  'Legal',
  'Security',
  'Finance',
  'HR',
];


import Box from '@mui/material/Box';

function App() {
  return (
    <>
      <CssBaseline />
      <Navigation departments={departments} />
      <Box sx={{ ml: { sm: 30 }, mt: 10, p: 2 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/it-support" element={<ITSupport />} />
          <Route path="/events" element={<Events />} />
          <Route path="/search" element={<Search />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/clearance" element={<ClearancePage />} />
          <Route path="/chat" element={<InternalChat />} />
          <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/employee-directory" element={<ProtectedRoute><EmployeeDirectoryAdmin /></ProtectedRoute>} />
          <Route path="/admin/announcements" element={<ProtectedRoute><AnnouncementsAdmin /></ProtectedRoute>} />
          <Route path="/admin/events" element={<ProtectedRoute><EventsAdmin /></ProtectedRoute>} />
          <Route path="/admin/documents" element={<ProtectedRoute><DocumentsAdmin /></ProtectedRoute>} />
          <Route path="/admin/departments" element={<ProtectedRoute><DepartmentsAdmin /></ProtectedRoute>} />
          <Route path="/admin/quick-links" element={<ProtectedRoute><QuickLinksAdmin /></ProtectedRoute>} />
          <Route path="/admin/policies-documents" element={<ProtectedRoute><PoliciesDocumentsAdmin /></ProtectedRoute>} />
          <Route path="/admin/news" element={<ProtectedRoute><NewsAdmin /></ProtectedRoute>} />
          <Route path="/admin/birthdays" element={<ProtectedRoute><BirthdaysAdmin /></ProtectedRoute>} />
          <Route path="/admin/leave-hr-notices" element={<ProtectedRoute><LeaveHRNoticesAdmin /></ProtectedRoute>} />
          <Route path="/admin/downloads-forms" element={<ProtectedRoute><DownloadsFormsAdmin /></ProtectedRoute>} />
          <Route path="/admin/org-chart-onboarding" element={<ProtectedRoute><OrgChartOnboardingAdmin /></ProtectedRoute>} />
          <Route path="/hr" element={<ProtectedRoute><HR /></ProtectedRoute>} />
          <Route path="/admin/asset-management" element={<ProtectedRoute><AssetManagementAdmin /></ProtectedRoute>} />
          <Route path="/login" element={<Login />} />
          {departments.map((dept) => (
            <Route
              key={dept}
              path={`/departments/${dept.toLowerCase().replace(/ /g, '-')}`}
              element={<DepartmentPage department={dept} />}
            />
          ))}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Box>
    </>
  );
}

export default App;
