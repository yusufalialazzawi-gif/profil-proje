import React, { Suspense, lazy, useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import { AuthContext } from './contexts/AuthContext';
import { LanguageContext } from './contexts/LanguageContext';

const ChatWidget = lazy(() => import('./components/ChatWidget'));

// Public Pages (Route-level Code Splitting)
const About = lazy(() => import('./pages/About'));
const Skills = lazy(() => import('./pages/Skills'));
const Services = lazy(() => import('./pages/Services'));
const ServiceRequestPage = lazy(() => import('./pages/ServiceRequestPage'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Videos = lazy(() => import('./pages/Videos'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Resume = lazy(() => import('./pages/Resume'));
const Certificates = lazy(() => import('./pages/Certificates'));
const Testimonials = lazy(() => import('./pages/Testimonials'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Maintenance = lazy(() => import('./pages/Maintenance'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PrivacyPolicy = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsConditions = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsConditions }))
);
const CookiePolicy = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.CookiePolicy }))
);

// Client Pages & Sidebar
const ClientSidebar = lazy(() => import('./pages/client/ClientSidebar'));
const ClientDashboard = lazy(() => import('./pages/client/ClientDashboard'));
const MyRequests = lazy(() => import('./pages/client/MyRequests'));
const MyProjects = lazy(() => import('./pages/client/MyProjects'));
const ProfileSettings = lazy(() => import('./pages/client/ProfileSettings'));

// Admin Pages & Sidebar
const AdminSidebar = lazy(() => import('./pages/admin/AdminSidebar'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ContentEditor = lazy(() => import('./pages/admin/ContentEditor'));
const ThemeEditor = lazy(() => import('./pages/admin/ThemeEditor'));
const ProjectsManager = lazy(() => import('./pages/admin/ProjectsManager'));
const VideosManager = lazy(() => import('./pages/admin/VideosManager'));
const ServicesManager = lazy(() => import('./pages/admin/ServicesManager'));
const ServiceRequestsManager = lazy(() => import('./pages/admin/ServiceRequestsManager'));
const AppointmentsManager = lazy(() => import('./pages/admin/AppointmentsManager'));
const ChatManager = lazy(() => import('./pages/admin/ChatManager'));
const FileManager = lazy(() => import('./pages/admin/FileManager'));
const SkillsAndResumeManager = lazy(() => import('./pages/admin/SkillsAndResumeManager'));
const TestimonialsManager = lazy(() => import('./pages/admin/TestimonialsManager'));
const UserRolesManager = lazy(() => import('./pages/admin/UserRolesManager'));
const SecurityLogs = lazy(() => import('./pages/admin/SecurityLogs'));
const BackupManager = lazy(() => import('./pages/admin/BackupManager'));
const Settings = lazy(() => import('./pages/admin/Settings'));

function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

function PrivateRoute({ children, allowedRoles }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== 'SUPER_ADMIN') {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  const { user } = useContext(AuthContext);
  const { siteSettings, language } = useContext(LanguageContext);
  const location = useLocation();

  const isMaintenanceMode = siteSettings?.system_flags?.maintenanceMode;
  const isAdminOrStaff = user && ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'].includes(user.role);

  if (isMaintenanceMode && !isAdminOrStaff && !location.pathname.startsWith('/admin')) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Maintenance />
      </Suspense>
    );
  }

  const isDashboardRoute =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/client');

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col font-sans selection:bg-primary selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-primary focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
      >
        {language === 'ar' ? 'تخطي إلى المحتوى' : language === 'tr' ? 'İçeriğe Geç' : 'Skip to content'}
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          {isDashboardRoute ? (
            <div className="flex min-h-[calc(100vh-4rem)]">
              {location.pathname.startsWith('/admin') ? <AdminSidebar /> : <ClientSidebar />}

              <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
                <Routes>
                  {/* Client Portal */}
                  <Route path="/client" element={<PrivateRoute allowedRoles={['CLIENT']}><ClientDashboard /></PrivateRoute>} />
                  <Route path="/client/requests" element={<PrivateRoute allowedRoles={['CLIENT']}><MyRequests /></PrivateRoute>} />
                  <Route path="/client/projects" element={<PrivateRoute allowedRoles={['CLIENT']}><MyProjects /></PrivateRoute>} />
                  <Route path="/client/appointments" element={<PrivateRoute allowedRoles={['CLIENT']}><ClientDashboard /></PrivateRoute>} />
                  <Route path="/client/profile" element={<PrivateRoute allowedRoles={['CLIENT']}><ProfileSettings /></PrivateRoute>} />

                  {/* Admin Portal */}
                  <Route path="/admin" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT']}><AdminDashboard /></PrivateRoute>} />
                  <Route path="/admin/content" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}><ContentEditor /></PrivateRoute>} />
                  <Route path="/admin/theme" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><ThemeEditor /></PrivateRoute>} />
                  <Route path="/admin/projects" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}><ProjectsManager /></PrivateRoute>} />
                  <Route path="/admin/videos" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}><VideosManager /></PrivateRoute>} />
                  <Route path="/admin/services" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><ServicesManager /></PrivateRoute>} />
                  <Route path="/admin/requests" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'SUPPORT']}><ServiceRequestsManager /></PrivateRoute>} />
                  <Route path="/admin/appointments" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'SUPPORT']}><AppointmentsManager /></PrivateRoute>} />
                  <Route path="/admin/chat" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'SUPPORT']}><ChatManager /></PrivateRoute>} />
                  <Route path="/admin/files" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}><FileManager /></PrivateRoute>} />
                  <Route path="/admin/resume" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'EDITOR']}><SkillsAndResumeManager /></PrivateRoute>} />
                  <Route path="/admin/testimonials" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><TestimonialsManager /></PrivateRoute>} />
                  <Route path="/admin/users" element={<PrivateRoute allowedRoles={['SUPER_ADMIN']}><UserRolesManager /></PrivateRoute>} />
                  <Route path="/admin/logs" element={<PrivateRoute allowedRoles={['SUPER_ADMIN']}><SecurityLogs /></PrivateRoute>} />
                  <Route path="/admin/backups" element={<PrivateRoute allowedRoles={['SUPER_ADMIN']}><BackupManager /></PrivateRoute>} />
                  <Route path="/admin/settings" element={<PrivateRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><Settings /></PrivateRoute>} />
                </Routes>
              </div>
            </div>
          ) : (
            <Routes>
              {/* Public Portfolio */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/services" element={<Services />} />
              <Route path="/service-request" element={<ServiceRequestPage />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/videos" element={<Videos />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/testimonials" element={<Testimonials />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-conditions" element={<TermsConditions />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          )}
        </Suspense>
      </main>

      {user && (
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
      )}

      {!isDashboardRoute && <Footer />}
    </div>
  );
}
