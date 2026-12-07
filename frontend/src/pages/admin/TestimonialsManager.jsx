import React, { useEffect, useState } from 'react';
import { Star, Check, X, Trash2 } from 'lucide-react';
import API from '../../services/api';

export default function TestimonialsManager() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = () => {
    API.get('/testimonials/admin').then((res) => setTestimonials(res.data)).catch(() => {});
  };

  const handleToggleApprove = async (id, currentApproved) => {
    try {
      await API.put(`/testimonials/admin/${id}`, { isApproved: !currentApproved });
      fetchTestimonials();
    } catch (e) {
      alert('Error updating testimonial status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete testimonial?')) return;
    try {
      await API.delete(`/testimonials/admin/${id}`);
      fetchTestimonials();
    } catch (e) {
      alert('Error deleting testimonial.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-text">Testimonials & Ratings Manager</h1>
        <p className="text-xs text-textSecondary">Approve, hide, or edit client ratings and reviews before they appear publicly</p>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5">Client Name</th>
                <th className="p-3.5">Rating</th>
                <th className="p-3.5">Review Content</th>
                <th className="p-3.5">Approval</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {testimonials.map((tItem) => (
                <tr key={tItem.id} className="hover:bg-bg/50">
                  <td className="p-3.5 font-bold">
                    <span>{tItem.clientName}</span>
                    <span className="text-[10px] text-textSecondary block">{tItem.serviceName || tItem.clientTitle}</span>
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold text-amber-500">{tItem.rating} ★</span>
                  </td>
                  <td className="p-3.5 max-w-xs truncate text-textSecondary">{tItem.reviewEn}</td>
                  <td className="p-3.5">
                    <button
                      onClick={() => handleToggleApprove(tItem.id, tItem.isApproved)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${
                        tItem.isApproved ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-red-500/10 text-red-500 border-red-500/30'
                      }`}
                    >
                      {tItem.isApproved ? 'Approved (Public)' : 'Pending Review'}
                    </button>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button onClick={() => handleDelete(tItem.id)} className="p-1.5 rounded-lg bg-surface border border-border text-red-500 hover:bg-red-500/10">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
