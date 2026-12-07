import React, { useEffect, useState, useContext } from 'react';
import { FileText, Clock, Paperclip, ChevronRight } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import API from '../../services/api';

export default function MyRequests() {
  const { language } = useContext(LanguageContext);
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    API.get('/service-requests/my').then((res) => {
      setRequests(res.data);
      if (res.data.length > 0) setSelectedRequest(res.data[0]);
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">My Service Requests</h1>
          <p className="text-xs text-textSecondary">View request status updates and audit logs</p>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="p-12 rounded-2xl bg-card border border-border text-center text-xs text-textSecondary">
          No service requests submitted yet.
        </div>
      ) : (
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
                    isSelected
                      ? 'bg-primary/10 border-primary shadow-md'
                      : 'bg-card border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-text text-sm">{r.service?.titleEn || 'Custom Service'}</h3>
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

          {/* Details */}
          {selectedRequest && (
            <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 space-y-6 shadow-sm">
              <div className="border-b border-border pb-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-primary">Request Details</span>
                <h2 className="text-xl font-bold text-text">{selectedRequest.service?.titleEn || 'Service Request'}</h2>
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white mt-1 shadow"
                  style={{ backgroundColor: selectedRequest.status?.color || '#3b82f6' }}
                >
                  Status: {selectedRequest.status?.nameEn}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <h4 className="font-semibold text-textSecondary">Project Details</h4>
                  <p className="text-text leading-relaxed mt-1 bg-bg p-3.5 rounded-xl border border-border">
                    {selectedRequest.projectDetails}
                  </p>
                </div>

                {selectedRequest.budget && (
                  <div>
                    <h4 className="font-semibold text-textSecondary">Budget</h4>
                    <p className="text-text">{selectedRequest.budget}</p>
                  </div>
                )}

                {selectedRequest.attachmentUrl && (
                  <div>
                    <h4 className="font-semibold text-textSecondary">Attachment</h4>
                    <a
                      href={selectedRequest.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline flex items-center gap-1 font-bold mt-1"
                    >
                      <Paperclip className="w-3.5 h-3.5" /> View Attached File
                    </a>
                  </div>
                )}

                {/* Status Timeline History */}
                <div className="pt-4 border-t border-border space-y-3">
                  <h4 className="font-bold text-text text-xs uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-primary" /> Status History Log
                  </h4>

                  <div className="space-y-2">
                    {(() => {
                      let history = [];
                      try { history = JSON.parse(selectedRequest.statusHistory || '[]'); } catch (e) {}
                      return history.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-bg border border-border flex items-start justify-between text-[11px]">
                          <div>
                            <span className="font-bold text-text block">{item.statusName}</span>
                            <span className="text-textSecondary">{item.note}</span>
                          </div>
                          <span className="text-textSecondary text-[9px]">
                            {new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
