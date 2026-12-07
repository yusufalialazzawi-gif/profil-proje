import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Layers, Calendar, MessageSquare, ArrowRight, Clock, PlusCircle } from 'lucide-react';
import ProjectTimeline from '../../components/ProjectTimeline';
import { AuthContext } from '../../contexts/AuthContext';
import API from '../../services/api';

export default function ClientDashboard() {
  const { user } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    API.get('/service-requests/my').then((res) => setRequests(res.data)).catch(() => {});
    API.get('/appointments/my').then((res) => setAppointments(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-primary to-accent text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider opacity-80">Client Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Welcome back, {user?.name}!</h1>
          <p className="text-xs text-white/80 mt-1 max-w-lg">Track your service request statuses, inspect active project stage timelines, and communicate with Sayif.</p>
        </div>

        <Link
          to="/service-request"
          className="px-5 py-2.5 rounded-xl bg-white text-primary text-xs font-extrabold hover:bg-opacity-90 transition-all shadow-md shrink-0 flex items-center space-x-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Service Request</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-card border border-border flex items-center space-x-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-extrabold text-text">{requests.length}</span>
            <span className="text-xs text-textSecondary font-medium">Service Requests</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border flex items-center space-x-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-extrabold text-text">{appointments.length}</span>
            <span className="text-xs text-textSecondary font-medium">Appointments</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border flex items-center space-x-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-secondary/10 border border-secondary/20 text-secondary flex items-center justify-center font-bold">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-extrabold text-text">1</span>
            <span className="text-xs text-textSecondary font-medium">Active Project</span>
          </div>
        </div>
      </div>

      {/* Active Project Stage Progress Timeline */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="font-bold text-text text-base">Current Project Progress</h3>
          <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            In Progress
          </span>
        </div>

        <ProjectTimeline />
      </div>

      {/* Recent Service Requests List */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="font-bold text-text text-base">My Service Requests</h3>
          <Link to="/client/requests" className="text-xs font-bold text-primary hover:underline">View All</Link>
        </div>

        {requests.length === 0 ? (
          <div className="text-center py-6 text-xs text-textSecondary">
            You have not submitted any service requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.slice(0, 3).map((req) => (
              <div key={req.id} className="p-4 rounded-xl bg-bg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <h4 className="font-bold text-text">{req.service?.titleEn || 'Service Request'}</h4>
                  <p className="text-textSecondary line-clamp-1">{req.projectDetails}</p>
                </div>
                <div className="flex items-center space-x-3 shrink-0">
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-sm"
                    style={{ backgroundColor: req.status?.color || '#3b82f6' }}
                  >
                    {req.status?.nameEn || 'New'}
                  </span>
                  <span className="text-textSecondary text-[10px]">{new Date(req.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
