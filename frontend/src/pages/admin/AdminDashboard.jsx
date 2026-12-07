import React, { useEffect, useState } from 'react';
import { Eye, FolderGit2, FileText, Calendar, Activity, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import API from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    API.get('/analytics/admin')
      .then((res) => setData(res.data))
      .catch(() => {});
  }, []);

  const metrics = data?.metrics || {
    totalVisits: 0,
    visitsToday: 0,
    totalProjects: 0,
    totalVideos: 0,
    totalRequests: 0,
    totalAppointments: 0,
  };

  const deviceData = (data?.devices || []).map((d) => ({
    name: d.deviceType,
    value: d._count.deviceType,
  }));

  const COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b'];

  return (
    <div dir="rtl" className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-text">لوحة التحكم — نظرة عامة</h1>
        <p className="text-xs text-textSecondary mt-1">
          إحصائيات الزيارات، المشاريع، طلبات الخدمات، والمواعيد بشكل مباشر
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-card border border-border space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-primary">
            <span className="text-xs font-bold text-textSecondary">زيارات اليوم</span>
            <Eye className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-text tabular-nums">
            {metrics.visitsToday}
          </span>
          <span className="text-[11px] text-textSecondary tabular-nums">
            الإجمالي: {metrics.totalVisits}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-accent">
            <span className="text-xs font-bold text-textSecondary">المشاريع</span>
            <FolderGit2 className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-text tabular-nums">
            {metrics.totalProjects}
          </span>
          <span className="text-[11px] text-textSecondary">مشاريع منشورة</span>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-secondary">
            <span className="text-xs font-bold text-textSecondary">طلبات الخدمات</span>
            <FileText className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-text tabular-nums">
            {metrics.totalRequests}
          </span>
          <span className="text-[11px] text-textSecondary">طلبات العملاء</span>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-xs font-bold text-textSecondary">المواعيد</span>
            <Calendar className="w-5 h-5" />
          </div>
          <span className="block text-2xl sm:text-3xl font-extrabold text-text tabular-nums">
            {metrics.totalAppointments}
          </span>
          <span className="text-[11px] text-textSecondary">حجوزات الاستشارة</span>
        </div>
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-card border border-border p-6 rounded-2xl space-y-4 shadow-sm">
          <h3 className="font-bold text-text text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> توزيع أجهزة الزوار
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceData.length > 0 ? deviceData : [{ name: 'Desktop', value: 1 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {deviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-card border border-border p-6 rounded-2xl space-y-4 shadow-sm">
          <h3 className="font-bold text-text text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-accent" /> آخر الصفحات التي تمت زيارتها
          </h3>

          <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
            {(data?.recentVisits || []).slice(0, 7).map((v) => (
              <div
                key={v.id}
                className="p-2.5 rounded-xl bg-bg border border-border flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-text block" dir="ltr">
                    {v.path}
                  </span>
                  <span className="text-[11px] text-textSecondary">
                    {v.deviceType} • {v.browser}
                  </span>
                </div>
                <span className="text-[10px] text-textSecondary tabular-nums">
                  {new Date(v.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
