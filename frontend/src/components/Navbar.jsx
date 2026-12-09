import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, Menu, X, User, LogOut, Bell, LayoutDashboard } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { LanguageContext } from '../contexts/LanguageContext';
import { SocketContext } from '../contexts/SocketContext';
import { LANGUAGES, pickLang } from '../utils/i18n';

const DEFAULT_SECTIONS = [
  { id: 'home', link: '/', nameAr: 'الرئيسية', nameEn: 'Home', nameTr: 'Ana Sayfa' },
  { id: 'about', link: '/about', nameAr: 'عني', nameEn: 'About', nameTr: 'Hakkımda' },
  { id: 'videos', link: '/videos', nameAr: 'الفيديوهات', nameEn: 'Videos', nameTr: 'Videolar' },
  { id: 'projects', link: '/projects', nameAr: 'المشاريع', nameEn: 'Projects', nameTr: 'Projeler' },
  { id: 'services', link: '/services', nameAr: 'الخدمات', nameEn: 'Services', nameTr: 'Hizmetler' },
  { id: 'skills', link: '/skills', nameAr: 'المهارات', nameEn: 'Skills', nameTr: 'Yetenekler' },
  { id: 'resume', link: '/resume', nameAr: 'السيرة', nameEn: 'Resume', nameTr: 'Özgeçmiş' },
  { id: 'testimonials', link: '/testimonials', nameAr: 'الآراء', nameEn: 'Reviews', nameTr: 'Yorumlar' },
  { id: 'blog', link: '/blog', nameAr: 'المدونة', nameEn: 'Blog', nameTr: 'Blog' },
  { id: 'contact', link: '/contact', nameAr: 'تواصل', nameEn: 'Contact', nameTr: 'İletişim' },
];

const AR_FALLBACK = Object.fromEntries(DEFAULT_SECTIONS.map((s) => [s.id, s.nameAr]));
AR_FALLBACK.hero = 'الرئيسية';
AR_FALLBACK.certificates = 'الشهادات';
AR_FALLBACK.gallery = 'المعرض';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { themeMode, toggleTheme } = useContext(ThemeContext);
  const { language, switchLanguage, siteSettings, t } = useContext(LanguageContext);
  const { unreadCount } = useContext(SocketContext);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  let sectionConfig = DEFAULT_SECTIONS;

  if (siteSettings && Array.isArray(siteSettings.section_config) && siteSettings.section_config.length > 0) {
    sectionConfig = siteSettings.section_config
      .filter((s) => s.isVisible)
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        id: s.id,
        link: s.id === 'hero' ? '/' : `/${s.id}`,
        nameAr: s.nameAr || AR_FALLBACK[s.id] || s.nameEn,
        nameEn: s.nameEn,
        nameTr: s.nameTr,
      }));
  }

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    navigate(link);
  };

  const brandName = pickLang(language, 'سيف', 'Sayif', 'Sayif');
  const brandRole = pickLang(language, 'مطور ومونتير', 'Developer & Editor', 'Geliştirici & Editör');

  return (
    <header className="sticky top-0 z-50 glass border-b border-border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Identity with Real Portrait Avatar */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-primary/30 shadow-sm bg-card shrink-0">
            <img
              src="/profile-avatar.webp"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/profile.jpg';
              }}
              alt={brandName}
              width={40}
              height={40}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-text">
              {brandName}
            </span>
            <span className="text-[11px] font-semibold text-primary">
              {brandRole}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {sectionConfig.map((item) => {
            const isActive = location.pathname === item.link;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.link)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-textSecondary hover:text-text hover:bg-card'
                }`}
              >
                {t(item, 'nameEn', 'nameTr', '', 'nameAr')}
              </button>
            );
          })}
        </nav>

        {/* Actions: Segmented AR/EN/TR Switcher + Theme + Auth */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Direct 3-Language Pill Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center p-0.5 rounded-xl bg-card border border-border"
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => switchLanguage(lang.code)}
                  title={lang.label}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    active
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-textSecondary hover:text-text'
                  }`}
                >
                  {lang.short}
                </button>
              );
            })}
          </div>

          {/* Theme Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded-xl text-textSecondary hover:text-text bg-card hover:bg-surface border border-border transition-colors flex items-center justify-center"
          >
            {themeMode === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-primary" />
            )}
          </button>

          {/* Auth State */}
          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                to={['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'].includes(user.role) ? '/admin' : '/client'}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-95 transition-opacity shadow-sm"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {['SUPER_ADMIN', 'ADMIN'].includes(user.role)
                    ? pickLang(language, 'الإدارة', 'Admin', 'Yönetim')
                    : pickLang(language, 'لوحتي', 'Portal', 'Panel')}
                </span>
              </Link>

              {unreadCount > 0 && (
                <div className="relative p-2 text-primary">
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 end-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                </div>
              )}

              <button
                type="button"
                onClick={logout}
                className="w-9 h-9 rounded-xl text-rose-500 hover:bg-rose-500/10 border border-border transition-colors flex items-center justify-center"
                title={pickLang(language, 'تسجيل الخروج', 'Logout', 'Çıkış Yap')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-95 transition-opacity shadow-sm"
            >
              <User className="w-3.5 h-3.5" />
              <span>{pickLang(language, 'دخول', 'Login', 'Giriş')}</span>
            </Link>
          )}

          {/* Mobile/Tablet Menu Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="xl:hidden w-9 h-9 rounded-xl text-textSecondary hover:text-text bg-card border border-border flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface border-b border-border px-4 py-4 space-y-2 shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {sectionConfig.map((item) => {
              const isActive = location.pathname === item.link;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.link)}
                  className={`px-3 py-2.5 text-xs font-bold rounded-xl text-start transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-textSecondary hover:text-text bg-card/60 hover:bg-card'
                  }`}
                >
                  {t(item, 'nameEn', 'nameTr', '', 'nameAr')}
                </button>
              );
            })}
          </div>

          {!user && (
            <div className="pt-2 border-t border-border sm:hidden">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" />
                <span>{pickLang(language, 'تسجيل الدخول', 'Login', 'Giriş Yap')}</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
