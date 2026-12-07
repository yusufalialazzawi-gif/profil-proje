import React, { useEffect, useState } from 'react';
import { FileText, CheckCircle, Clock, Paperclip } from 'lucide-react';
import API from '../../services/api';

export default function ServiceRequestsManager() {
  const [requests, setRequests] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [statusNote, setStatusNote] = useState('');

  useEffect(() => {
    fetchRequests();
    fetchStatuses();
  }, []);

  const fetchRequests = () => {
    API.get('/service-requests/admin').then((res) => {
      setRequests(res.data);
      if (res.data.length > 0) setSelectedRequest(res.data[0]);
    }).catch(() => {});
  };

  const fetchStatuses = () => {
    API.get('/service-requests/statuses').then((res) => setStatuses(res.data)).catch(() => {});
  };

  const handleStatusChange = async (statusId) => {
    if (!selectedRequest) return;
    try {
      await API.put(`/service-requests/admin/${selectedRequest.id}/status`, {
        statusId,
        note: statusNote || 'Status updated by Admin',
      });
      setStatusNote('');
      fetchRequests();
    } catch (e) {
      alert('Error updating status.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-text">Service Requests Manager</h1>
        <p className="text-xs text-textSecondary">Review submitted client inquiries, change pipeline status, and trigger notifications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* List */}
        <div className="lg:col-span-5 space-y-3">
          {requests.map((r) => {
            const isSelected = selectedRequest?.id === r.id;
            return (
              <div
                key={r.id}
                onClick={() => setSelectedRequest(r)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                  isSelected ? 'bg-primary/10 border-primary shadow-md' : 'bg-card border-border hover:border-primary/50'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-text text-sm">{r.clientName}</h3>
                    <span className="text-[10px] text-textSecondary">{r.clientEmail}</span>
                  </div>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm"
                    style={{ backgroundColor: r.status?.color || '#3b82f6' }}
                  >
                    {r.status?.nameEn || 'New'}
                  </span>
                </div>
                <p className="text-xs text-textSecondary line-clamp-2">{r.projectDetails}</p>
                <span className="text-[10px] text-textSecondary block">Submitted {new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            );
          })}
        </div>

        {/* Selected Request Detail & Status Updater */}
        {selectedRequest && (
          <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 space-y-6 shadow-sm">
            <div className="border-b border-border pb-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-primary">Service Inquiry</span>
              <h2 className="text-xl font-bold text-text">{selectedRequest.clientName}</h2>
              <span className="text-xs text-textSecondary block">{selectedRequest.clientEmail}</span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-semibold text-textSecondary mb-1">Project Details</h4>
                <p className="p-3.5 rounded-xl bg-bg border border-border text-text leading-relaxed">
                  {selectedRequest.projectDetails}
                </p>
              </div>

              {selectedRequest.budget && (
                <div>
                  <h4 className="font-semibold text-textSecondary">Budget</h4>
                  <p className="text-text font-bold">{selectedRequest.budget}</p>
                </div>
              )}

              {selectedRequest.attachmentUrl && (
                <div>
                  <h4 className="font-semibold text-textSecondary">Attachment</h4>
                  <a href={selectedRequest.attachmentUrl} target="_blank" rel="noreferrer" className="text-primary font-bold underline flex items-center gap-1 mt-1">
                    <Paperclip className="w-3.5 h-3.5" /> Open Attachment
                  </a>
                </div>
              )}

              {/* Status Updater */}
              <div className="pt-4 border-t border-border space-y-3">
                <h4 className="font-bold text-text text-xs uppercase">Update Request Pipeline Status</h4>
                
                <input
                  type="text"
                  placeholder="Add note for status update (e.g. Reviewed specs, accepting project)..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />

                <div className="flex flex-wrap gap-2">
                  {statuses.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => handleStatusChange(st.id)}
                      className="px-3 py-1.5 rounded-xl text-white text-xs font-bold hover:opacity-90 shadow-sm"
                      style={{ backgroundColor: st.color }}
                    >
                      Set to {st.nameEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
