import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, Globe, Menu, X, User, LogOut, Bell, LayoutDashboard } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { LanguageContext } from '../contexts/LanguageContext';
import { SocketContext } from '../contexts/SocketContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { themeMode, toggleTheme } = useContext(ThemeContext);
  const { language, switchLanguage, siteSettings, t } = useContext(LanguageContext);
  const { unreadCount } = useContext(SocketContext);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Load nav sections order & visibility from siteSettings if available
  let sectionConfig = [
    { id: 'home', link: '/', nameEn: 'Home', nameTr: 'Ana Sayfa' },
    { id: 'about', link: '/about', nameEn: 'About', nameTr: 'Hakkımda' },
    { id: 'skills', link: '/skills', nameEn: 'Skills', nameTr: 'Yetenekler' },
    { id: 'services', link: '/services', nameEn: 'Services', nameTr: 'Hizmetler' },
    { id: 'projects', link: '/projects', nameEn: 'Projects', nameTr: 'Projeler' },
    { id: 'videos', link: '/videos', nameEn: 'Videos', nameTr: 'Videolar' },
    { id: 'gallery', link: '/gallery', nameEn: 'Gallery', nameTr: 'Galeri' },
    { id: 'resume', link: '/resume', nameEn: 'Resume', nameTr: 'Özgeçmiş' },
    { id: 'certificates', link: '/certificates', nameEn: 'Certificates', nameTr: 'Sertifikalar' },
    { id: 'testimonials', link: '/testimonials', nameEn: 'Testimonials', nameTr: 'Referanslar' },
    { id: 'blog', link: '/blog', nameEn: 'Blog', nameTr: 'Blog' },
    { id: 'contact', link: '/contact', nameEn: 'Contact', nameTr: 'İletişim' },
  ];

  if (siteSettings && siteSettings.section_config) {
    try {
      const dbSections = siteSettings.section_config;
      sectionConfig = dbSections
        .filter((s) => s.isVisible)
        .sort((a, b) => a.order - b.order)
        .map((s) => ({
          id: s.id,
          link: s.id === 'hero' ? '/' : `/${s.id}`,
          nameEn: s.nameEn,
          nameTr: s.nameTr,
        }));
    } catch (e) {}
  }

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    navigate(link);
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
            S
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight text-text">Sayif</span>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-primary">Developer & Editor</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
          {sectionConfig.map((item) => {
            const isActive = location.pathname === item.link;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.link)}
                className={`px-3 py-1.5 text-xs xl:text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-textSecondary hover:text-text hover:bg-surface'
                }`}
              >
                {t(item, 'nameEn', 'nameTr')}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* EN / TR Language Toggle */}
          <button
            onClick={() => switchLanguage(language === 'en' ? 'tr' : 'en')}
            className="p-2 rounded-lg text-textSecondary hover:text-text hover:bg-surface border border-border transition-colors flex items-center space-x-1 text-xs font-semibold"
            title="Switch Language"
          >
            <Globe className="w-4 h-4 text-primary" />
            <span className="uppercase">{language}</span>
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-textSecondary hover:text-text hover:bg-surface border border-border transition-colors"
            title="Toggle Theme"
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-primary" />}
          </button>

          {/* Auth State */}
          {user ? (
            <div className="flex items-center space-x-2">
              <Link
                to={['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'].includes(user.role) ? '/admin' : '/client'}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:opacity-90 transition-opacity shadow-md"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{['SUPER_ADMIN', 'ADMIN'].includes(user.role) ? 'Admin' : 'Dashboard'}</span>
              </Link>

              {unreadCount > 0 && (
                <div className="relative p-2 text-primary">
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                </div>
              )}

              <button
                onClick={logout}
                className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 border border-border transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center space-x-1 px-3.5 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:opacity-90 transition-opacity shadow-md"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-textSecondary hover:text-text hover:bg-surface border border-border"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden glass border-b border-border px-4 py-3 space-y-1 animate-fadeIn">
          {sectionConfig.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.link)}
              className="w-full text-left px-3 py-2 text-sm font-medium text-textSecondary hover:text-text hover:bg-surface rounded-lg"
            >
              {t(item, 'nameEn', 'nameTr')}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
