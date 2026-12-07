import React, { useContext, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Skills from './pages/Skills';
import Services from './pages/Services';
import ServiceRequestPage from './pages/ServiceRequestPage';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Videos from './pages/Videos';
import Gallery from './pages/Gallery';
import Resume from './pages/Resume';
import Certificates from './pages/Certificates';
import Testimonials from './pages/Testimonials';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Maintenance from './pages/Maintenance';
import NotFound from './pages/NotFound';
import { PrivacyPolicy, TermsConditions, CookiePolicy } from './pages/LegalPages';

// Client Pages & Sidebar
import ClientSidebar from './pages/client/ClientSidebar';
import ClientDashboard from './pages/client/ClientDashboard';
import MyRequests from './pages/client/MyRequests';
import MyProjects from './pages/client/MyProjects';
import ProfileSettings from './pages/client/ProfileSettings';

// Admin Pages & Sidebar
import AdminSidebar from './pages/admin/AdminSidebar';
import AdminDashboard from './pages/admin/AdminDashboard';
import ContentEditor from './pages/admin/ContentEditor';
import ThemeEditor from './pages/admin/ThemeEditor';
import ProjectsManager from './pages/admin/ProjectsManager';
import VideosManager from './pages/admin/VideosManager';
import ServicesManager from './pages/admin/ServicesManager';
import ServiceRequestsManager from './pages/admin/ServiceRequestsManager';
import AppointmentsManager from './pages/admin/AppointmentsManager';
import ChatManager from './pages/admin/ChatManager';
import FileManager from './pages/admin/FileManager';
import SkillsAndResumeManager from './pages/admin/SkillsAndResumeManager';
import TestimonialsManager from './pages/admin/TestimonialsManager';
import UserRolesManager from './pages/admin/UserRolesManager';
import SecurityLogs from './pages/admin/SecurityLogs';
import BackupManager from './pages/admin/BackupManager';
import Settings from './pages/admin/Settings';

import { AuthContext } from './contexts/AuthContext';
import { LanguageContext } from './contexts/LanguageContext';
import API from './services/api';

// Auth Guard
function PrivateRoute({ children, allowedRoles }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="py-20 text-center text-textSecondary text-xs">Authenticating...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role) && user.role !== 'SUPER_ADMIN') {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  const { user } = useContext(AuthContext);
  const { siteSettings } = useContext(LanguageContext);
  const location = useLocation();

  const isMaintenanceMode = siteSettings?.system_flags?.maintenanceMode;
  const isAdminOrStaff = user && ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'].includes(user.role);

  if (isMaintenanceMode && !isAdminOrStaff && !location.pathname.startsWith('/admin')) {
    return <Maintenance />;
  }

  const isDashboardRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/client');

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col font-sans selection:bg-primary selection:text-white">
      
      {/* Sticky Top Navbar */}
      <Navbar />

      <main className="flex-1">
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
      </main>

      {/* Real-time Messenger Widget for logged in users */}
      <ChatWidget />

      {/* Footer */}
      {!isDashboardRoute && <Footer />}
    </div>
  );
}
