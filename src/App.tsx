import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortalSecurityProvider } from './components/common/ContentProtectionShield';
import { ProtectedTeacherRoute } from './components/ProtectedTeacherRoute';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { StudentIdentityProvider } from './context/StudentIdentityContext';
import { ToastProvider } from './context/ToastContext';
import { StudentLayout } from './layouts/StudentLayout';
import { TeacherLayout } from './layouts/TeacherLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { StudentClassPage } from './pages/student/StudentClassPage';
import { StudentHomePage } from './pages/student/StudentHomePage';
import { StudentLessonPage } from './pages/student/StudentLessonPage';
import { StudentMyProgressPage } from './pages/student/StudentMyProgressPage';
import { StudentSubjectPage } from './pages/student/StudentSubjectPage';
import { StudentUnitPage } from './pages/student/StudentUnitPage';
import { AcademicManagementPage } from './pages/teacher/AcademicManagementPage';
import { AddStudentResumeCodePage } from './pages/teacher/AddStudentResumeCodePage';
import { AiCurriculumStudioPage } from './pages/teacher/AiCurriculumStudioPage';
import { QuestionPaperHubPage } from './pages/teacher/QuestionPaperHubPage';
import { DocumentDetailsPage } from './pages/teacher/DocumentDetailsPage';
import { PdfLibraryPage } from './pages/teacher/PdfLibraryPage';
import { PublishedLessonsPage } from './pages/teacher/PublishedLessonsPage';
import { SchoolsManagementPage } from './pages/teacher/SchoolsManagementPage';
import { SchoolTeachersPage } from './pages/teacher/SchoolTeachersPage';
import { SettingsPage } from './pages/teacher/SettingsPage';
import { TeacherActivitiesCatalogPage } from './pages/teacher/TeacherActivitiesCatalogPage';
import { TeacherAssessmentsCatalogPage } from './pages/teacher/TeacherAssessmentsCatalogPage';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherReportsPage } from './pages/teacher/TeacherReportsPage';
import { TeacherStudentProgressPage } from './pages/teacher/TeacherStudentProgressPage';
import { TextbooksPage } from './pages/teacher/TextbooksPage';
import { TextbookUnitsWorkspace } from './pages/teacher/TextbookUnitsPage';
import { UnitsLessonsPage } from './pages/teacher/UnitsLessonsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <StudentIdentityProvider>
              <PortalSecurityProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public Landing & Auth */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />

                  {/* Public Student Learning Hub (Strictly Separate Experience, Published Content Only) */}
                  <Route path="/learn" element={<StudentLayout />}>
                    <Route index element={<StudentHomePage />} />
                    <Route path="my-progress" element={<StudentMyProgressPage />} />
                    <Route path="question-bank" element={<Navigate to="/learn" replace />} />
                    <Route path="class-1" element={<StudentClassPage gradeNumber={1} />} />
                    <Route path="class-1/writing-practice" element={<Navigate to="/learn/class-1" replace />} />
                    <Route path="class-2" element={<StudentClassPage gradeNumber={2} />} />
                    <Route path="class-3" element={<StudentClassPage gradeNumber={3} />} />
                    <Route path="class-4" element={<StudentClassPage gradeNumber={4} />} />
                    <Route path="class-5" element={<StudentClassPage gradeNumber={5} />} />
                    <Route path="class-6" element={<StudentClassPage gradeNumber={6} />} />
                    <Route path="class-7" element={<StudentClassPage gradeNumber={7} />} />
                    <Route path="class-8" element={<StudentClassPage gradeNumber={8} />} />
                    <Route
                      path=":classSlug/:subjectSlug"
                      element={<StudentSubjectPage />}
                    />
                    <Route
                      path=":classSlug/:subjectSlug/:unitSegment/:unitSlug"
                      element={<StudentUnitPage />}
                    />
                    <Route
                      path=":classSlug/:subjectSlug/:unitSegment/:unitSlug/lesson/:lessonId"
                      element={<StudentLessonPage />}
                    />
                    <Route path="*" element={<Navigate to="/learn" replace />} />
                  </Route>

                  {/* Protected Teacher Studio (Strictly Authorised Teachers & Super Admins) */}
                  <Route
                    path="/teacher"
                    element={
                      <ProtectedTeacherRoute>
                        <TeacherLayout />
                      </ProtectedTeacherRoute>
                    }
                  >
                    <Route index element={<Navigate to="/teacher/dashboard" replace />} />
                    <Route path="dashboard" element={<TeacherDashboard />} />
                    <Route path="add-student" element={<AddStudentResumeCodePage />} />
                    <Route
                      path="academic"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <AcademicManagementPage />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="documents"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <PdfLibraryPage mode="all" />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="documents/:documentId"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <DocumentDetailsPage />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="textbooks"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <TextbooksPage />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="textbooks/:textbookId"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <TextbookUnitsWorkspace />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="lba"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <PdfLibraryPage mode="lba" />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="ai-curriculum-studio"
                      element={<AiCurriculumStudioPage />}
                    />
                    <Route path="ai-studio" element={<AiCurriculumStudioPage />} />
                    <Route path="lessons" element={<UnitsLessonsPage />} />
                    <Route
                      path="activities"
                      element={<TeacherActivitiesCatalogPage />}
                    />
                    <Route
                      path="assessments"
                      element={<TeacherAssessmentsCatalogPage />}
                    />
                    <Route
                      path="question-papers"
                      element={<QuestionPaperHubPage />}
                    />
                    <Route
                      path="english-paper-generator"
                      element={<QuestionPaperHubPage />}
                    />
                    <Route path="published" element={<PublishedLessonsPage />} />
                    <Route
                      path="student-progress"
                      element={<TeacherStudentProgressPage />}
                    />
                    <Route
                      path="students"
                      element={<TeacherStudentProgressPage />}
                    />
                    <Route path="reports" element={<TeacherReportsPage />} />
                    <Route path="staff" element={<SchoolTeachersPage />} />
                    <Route
                      path="schools"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <SchoolsManagementPage />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route
                      path="settings"
                      element={
                        <ProtectedTeacherRoute requireSuperAdmin>
                          <SettingsPage />
                        </ProtectedTeacherRoute>
                      }
                    />
                    <Route path="*" element={<Navigate to="/teacher/dashboard" replace />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
              </PortalSecurityProvider>
            </StudentIdentityProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
