import React, { useEffect, useState } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Settings, Save } from 'lucide-react';
import API from '../../services/api';

export default function AppointmentsManager() {
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [activeTab, setActiveTab] = useState('bookings');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    fetchAppointments();
    fetchAvailability();
  }, []);

  const fetchAppointments = () => {
    API.get('/appointments/admin').then((res) => setAppointments(res.data)).catch(() => {});
  };

  const fetchAvailability = () => {
    API.get('/appointments/admin/availability').then((res) => setAvailability(res.data)).catch(() => {});
  };

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/appointments/admin/${id}/status`, { status, adminNote });
      setAdminNote('');
      fetchAppointments();
    } catch (e) {
      alert('Error updating appointment status.');
    }
  };

  const handleSaveAvailability = async () => {
    try {
      await API.put('/appointments/admin/availability', { days: availability });
      alert('Working hours & availability updated successfully.');
    } catch (e) {
      alert('Error saving availability.');
    }
  };

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Appointments & Working Hours Manager</h1>
          <p className="text-xs text-textSecondary">Manage client bookings and configure working days & slot availability</p>
        </div>

        <div className="flex bg-surface border border-border p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-3 py-1.5 rounded-lg ${activeTab === 'bookings' ? 'bg-primary text-white' : 'text-textSecondary'}`}
          >
            Bookings
          </button>
          <button
            onClick={() => setActiveTab('working_hours')}
            className={`px-3 py-1.5 rounded-lg ${activeTab === 'working_hours' ? 'bg-primary text-white' : 'text-textSecondary'}`}
          >
            Working Hours
          </button>
        </div>
      </div>

      {activeTab === 'bookings' ? (
        <div className="space-y-4">
          <div className="p-4 bg-card border border-border rounded-xl text-xs flex items-center space-x-2">
            <span className="font-semibold text-textSecondary">Note for Client Email:</span>
            <input
              type="text"
              placeholder="e.g. Confirmed! Here is the meeting link..."
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              className="flex-1 bg-bg border border-border rounded-xl px-3 py-1.5 text-text"
            />
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                    <th className="p-3.5">Client</th>
                    <th className="p-3.5">Topic/Type</th>
                    <th className="p-3.5">Date & Time</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-text">
                  {appointments.map((a) => (
                    <tr key={a.id} className="hover:bg-bg/50">
                      <td className="p-3.5">
                        <span className="font-bold block">{a.clientName}</span>
                        <span className="text-[10px] text-textSecondary">{a.clientEmail}</span>
                      </td>
                      <td className="p-3.5 font-semibold">{a.type}</td>
                      <td className="p-3.5 font-bold text-primary">{a.date} at {a.time} ({a.durationMinutes}m)</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          a.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                          a.status === 'rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                          'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        {a.status !== 'accepted' && (
                          <button onClick={() => handleStatusChange(a.id, 'accepted')} className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white font-bold text-[10px]">
                            Accept
                          </button>
                        )}
                        {a.status !== 'rejected' && (
                          <button onClick={() => handleStatusChange(a.id, 'rejected')} className="px-2.5 py-1 rounded-lg bg-red-500 text-white font-bold text-[10px]">
                            Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm text-xs">
          <h3 className="font-bold text-text text-base">Configure Working Days & Hours</h3>

          <div className="space-y-3">
            {availability.map((day, idx) => (
              <div key={day.id || idx} className="p-4 rounded-xl bg-bg border border-border flex flex-wrap items-center justify-between gap-3">
                <div className="w-28 font-bold text-text">{dayNames[day.dayOfWeek]}</div>

                <div className="flex items-center space-x-2">
                  <span>Open:</span>
                  <input
                    type="time"
                    value={day.startTime}
                    onChange={(e) => {
                      const updated = [...availability];
                      updated[idx].startTime = e.target.value;
                      setAvailability(updated);
                    }}
                    className="bg-surface border border-border rounded-lg p-1.5 text-text"
                  />
                  <span>to</span>
                  <input
                    type="time"
                    value={day.endTime}
                    onChange={(e) => {
                      const updated = [...availability];
                      updated[idx].endTime = e.target.value;
                      setAvailability(updated);
                    }}
                    className="bg-surface border border-border rounded-lg p-1.5 text-text"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={day.isClosed}
                    onChange={(e) => {
                      const updated = [...availability];
                      updated[idx].isClosed = e.target.checked;
                      setAvailability(updated);
                    }}
                  />
                  <span>Closed Day</span>
                </div>
              </div>
            ))}
          </div>

          <button onClick={handleSaveAvailability} className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save Working Hours</span>
          </button>
        </div>
      )}
    </div>
  );
}
