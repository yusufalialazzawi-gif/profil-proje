import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Layers, MessageSquare, Calendar, User, LogOut } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';

export default function ClientSidebar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard Home', link: '/client', icon: LayoutDashboard },
    { label: 'My Requests', link: '/client/requests', icon: FileText },
    { label: 'My Projects', link: '/client/projects', icon: Layers },
    { label: 'My Appointments', link: '/client/appointments', icon: Calendar },
    { label: 'Profile Settings', link: '/client/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-surface border-r border-border min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        
        {/* User Card */}
        <div className="p-3.5 rounded-xl bg-bg border border-border flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
            {user?.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
            ) : (
              user?.name?.charAt(0) || 'C'
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <h4 className="text-xs font-bold text-text truncate">{user?.name}</h4>
            <span className="text-[10px] text-textSecondary uppercase font-semibold">Client Portal</span>
          </div>
        </div>

        {/* Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.link;
            return (
              <Link
                key={item.link}
                to={item.link}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-textSecondary hover:text-text hover:bg-bg'
                }`}
              >
                <Icon className="w-4 h-4" />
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
        <span>Logout</span>
      </button>
    </aside>
  );
}
