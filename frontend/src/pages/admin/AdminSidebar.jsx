import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Edit3, Palette, FolderGit2, Video, Layers,
  FileText, Calendar, MessageSquare, Folder, Users, ShieldAlert,
  HardDrive, Settings, LogOut, Award, FileCode
} from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';

export default function AdminSidebar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const menuItems = [
    { label: 'Overview', link: '/admin', icon: LayoutDashboard },
    { label: 'Content Editor', link: '/admin/content', icon: Edit3 },
    { label: 'Theme & Colors', link: '/admin/theme', icon: Palette },
    { label: 'Projects', link: '/admin/projects', icon: FolderGit2 },
    { label: 'Videos', link: '/admin/videos', icon: Video },
    { label: 'Services & Pipeline', link: '/admin/services', icon: Layers },
    { label: 'Service Requests', link: '/admin/requests', icon: FileText },
    { label: 'Appointments', link: '/admin/appointments', icon: Calendar },
    { label: 'Live Chat', link: '/admin/chat', icon: MessageSquare },
    { label: 'File Manager', link: '/admin/files', icon: Folder },
    { label: 'Skills & Resume', link: '/admin/resume', icon: FileCode },
    { label: 'Testimonials', link: '/admin/testimonials', icon: Award },
    ...(isSuperAdmin
      ? [
          { label: 'User Roles', link: '/admin/users', icon: Users },
          { label: 'Security Logs', link: '/admin/logs', icon: ShieldAlert },
          { label: 'Backups', link: '/admin/backups', icon: HardDrive },
        ]
      : []),
    { label: 'System Settings', link: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-surface border-r border-border min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden lg:flex">
      <div className="space-y-6">
        
        {/* Admin User Card */}
        <div className="p-3.5 rounded-xl bg-bg border border-border flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-white shadow">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="flex-1 overflow-hidden">
            <h4 className="text-xs font-bold text-text truncate">{user?.name}</h4>
            <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider">{user?.role}</span>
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
                className={`flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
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
        onClick={logout}
        className="flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 border border-border transition-colors w-full"
      >
        <LogOut className="w-4 h-4" />
        <span>Logout Admin</span>
      </button>
    </aside>
  );
}
