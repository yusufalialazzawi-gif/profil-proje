import React, { useEffect, useState } from 'react';
import { ShieldAlert, Activity } from 'lucide-react';
import API from '../../services/api';

export default function SecurityLogs() {
  const [securityLogs, setSecurityLogs] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [tab, setTab] = useState('security');

  useEffect(() => {
    API.get('/logs/security').then((res) => setSecurityLogs(res.data)).catch(() => {});
    API.get('/logs/activity').then((res) => setActivityLogs(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Security & Activity Audit Logs</h1>
          <p className="text-xs text-textSecondary">Audit failed login attempts, password changes, admin actions, and upload security events</p>
        </div>

        <div className="flex bg-surface border border-border p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setTab('security')}
            className={`px-3.5 py-1.5 rounded-lg ${tab === 'security' ? 'bg-primary text-white' : 'text-textSecondary'}`}
          >
            Security Events
          </button>
          <button
            onClick={() => setTab('activity')}
            className={`px-3.5 py-1.5 rounded-lg ${tab === 'activity' ? 'bg-primary text-white' : 'text-textSecondary'}`}
          >
            Admin Activity
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">{tab === 'security' ? 'Event Type' : 'Action'}</th>
                <th className="p-3.5">User / Email</th>
                <th className="p-3.5">IP Address</th>
                <th className="p-3.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {(tab === 'security' ? securityLogs : activityLogs).map((log) => (
                <tr key={log.id} className="hover:bg-bg/50">
                  <td className="p-3.5 text-textSecondary">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="p-3.5 font-bold uppercase text-primary">
                    {tab === 'security' ? log.eventType : log.action}
                  </td>
                  <td className="p-3.5 font-semibold">{log.email || log.userName || 'System'}</td>
                  <td className="p-3.5 text-textSecondary">{log.ipAddress || '127.0.0.1'}</td>
                  <td className="p-3.5 text-textSecondary line-clamp-1">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
