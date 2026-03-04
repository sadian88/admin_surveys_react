import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider } from './context/AdminContext';
import { AdminGuard } from './guards/AdminGuard';
import { AdminLayout } from './layouts/AdminLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { SurveysPage } from './pages/SurveysPage';
import { SurveyEditorPage } from './pages/SurveyEditorPage';
import { SurveyResponsesPage } from './pages/SurveyResponsesPage';
import { SurveyTabulationPage } from './pages/SurveyTabulationPage';
import { SurveyAssignPage } from './pages/SurveyAssignPage';
import { RegistrationsPage } from './pages/RegistrationsPage';
import { RegistrationDetailPage } from './pages/RegistrationDetailPage';
import { AttendeesPage } from './pages/AttendeesPage';
import { AttendeeDetailPage } from './pages/AttendeeDetailPage';
import { CoursesPage } from './pages/CoursesPage';

export default function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<AdminGuard />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />

              <Route path="/surveys" element={<SurveysPage />} />
              <Route path="/surveys/new" element={<SurveyEditorPage />} />
              <Route path="/surveys/:id/edit" element={<SurveyEditorPage />} />
              <Route path="/surveys/:id/responses" element={<SurveyResponsesPage />} />
              <Route path="/surveys/:id/tabulation" element={<SurveyTabulationPage />} />
              <Route path="/surveys/:id/assign" element={<SurveyAssignPage />} />

              <Route path="/registrations" element={<RegistrationsPage />} />
              <Route path="/registrations/:id" element={<RegistrationDetailPage />} />

              <Route path="/attendees" element={<AttendeesPage />} />
              <Route path="/attendees/:id" element={<AttendeeDetailPage />} />

              <Route path="/courses" element={<CoursesPage />} />

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminProvider>
  );
}
