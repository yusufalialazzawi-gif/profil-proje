import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Edit3,
  Palette,
  FolderGit2,
  Video,
  Layers,
  FileText,
  Calendar,
  MessageSquare,
  Folder,
  Users,
  ShieldAlert,
  HardDrive,
  Settings,
  LogOut,
  Award,
  FileCode,
} from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';

export default function AdminSidebar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const menuItems = [
    { label: 'نظرة عامة', link: '/admin', icon: LayoutDashboard },
    { label: 'محرر المحتوى', link: '/admin/content', icon: Edit3 },
    { label: 'الألوان والمظهر', link: '/admin/theme', icon: Palette },
    { label: 'المشاريع', link: '/admin/projects', icon: FolderGit2 },
    { label: 'الفيديوهات', link: '/admin/videos', icon: Video },
    { label: 'الخدمات والمراحل', link: '/admin/services', icon: Layers },
    { label: 'طلبات الخدمات', link: '/admin/requests', icon: FileText },
    { label: 'المواعيد', link: '/admin/appointments', icon: Calendar },
    { label: 'المحادثات', link: '/admin/chat', icon: MessageSquare },
    { label: 'مدير الملفات', link: '/admin/files', icon: Folder },
    { label: 'المهارات والسيرة', link: '/admin/resume', icon: FileCode },
    { label: 'آراء العملاء', link: '/admin/testimonials', icon: Award },
    ...(isSuperAdmin
      ? [
          { label: 'المستخدمون والصلاحيات', link: '/admin/users', icon: Users },
          { label: 'سجل الأمان', link: '/admin/logs', icon: ShieldAlert },
          { label: 'النسخ الاحتياطي', link: '/admin/backups', icon: HardDrive },
        ]
      : []),
    { label: 'إعدادات النظام', link: '/admin/settings', icon: Settings },
  ];

  return (
    <aside
      dir="rtl"
      className="w-64 bg-surface border-e border-border min-h-[calc(100vh-4rem)] p-4 hidden lg:flex flex-col justify-between shrink-0"
    >
      <div className="space-y-6">
        {/* Admin User Card */}
        <div className="p-3.5 rounded-xl bg-bg border border-border flex items-center gap-3">
          <img
            src="/profile-avatar.webp"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/profile.jpg';
            }}
            alt={user?.name || 'المدير'}
            className="w-10 h-10 rounded-xl object-cover object-top border border-primary/30 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-text truncate">{user?.name || 'مدير الموقع'}</h4>
            <span className="text-[10px] font-bold text-primary">لوحة الإدارة</span>
          </div>
        </div>

        {/* Menu Links */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.link;
            return (
              <Link
                key={item.link}
                to={item.link}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-textSecondary hover:text-text hover:bg-bg'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={logout}
        className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 border border-border transition-colors w-full mt-6"
      >
        <LogOut className="w-4 h-4" />
        <span>تسجيل الخروج</span>
      </button>
    </aside>
  );
}
