import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Layers, Palette, Save, X } from 'lucide-react';
import API from '../../services/api';

export default function ServicesManager() {
  const [services, setServices] = useState([]);
  const [statuses, setStatuses] = useState([]);

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [titleEn, setTitleEn] = useState('');
  const [titleTr, setTitleTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionTr, setDescriptionTr] = useState('');
  const [icon, setIcon] = useState('Code');

  // Status Pipeline State
  const [newStatusEn, setNewStatusEn] = useState('');
  const [newStatusTr, setNewStatusTr] = useState('');
  const [newStatusColor, setNewStatusColor] = useState('#3b82f6');

  useEffect(() => {
    fetchServices();
    fetchStatuses();
  }, []);

  const fetchServices = () => {
    API.get('/services/admin').then((res) => setServices(res.data)).catch(() => {});
  };

  const fetchStatuses = () => {
    API.get('/service-requests/statuses').then((res) => setStatuses(res.data)).catch(() => {});
  };

  const handleOpenServiceModal = (s = null) => {
    if (s) {
      setEditingServiceId(s.id);
      setTitleEn(s.titleEn);
      setTitleTr(s.titleTr);
      setDescriptionEn(s.descriptionEn);
      setDescriptionTr(s.descriptionTr);
      setIcon(s.icon || 'Code');
    } else {
      setEditingServiceId(null);
      setTitleEn('');
      setTitleTr('');
      setDescriptionEn('');
      setDescriptionTr('');
      setIcon('Code');
    }
    setIsServiceModalOpen(true);
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    const payload = { titleEn, titleTr, descriptionEn, descriptionTr, icon };
    try {
      if (editingServiceId) {
        await API.put(`/services/admin/${editingServiceId}`, payload);
      } else {
        await API.post('/services/admin', payload);
      }
      setIsServiceModalOpen(false);
      fetchServices();
    } catch (e) {
      alert('Error saving service.');
    }
  };

  const handleAddStatus = async (e) => {
    e.preventDefault();
    if (!newStatusEn) return;
    try {
      await API.post('/service-requests/statuses', {
        nameEn: newStatusEn,
        nameTr: newStatusTr || newStatusEn,
        color: newStatusColor,
        order: statuses.length + 1,
      });
      setNewStatusEn('');
      setNewStatusTr('');
      fetchStatuses();
    } catch (e) {
      alert('Error creating status.');
    }
  };

  const handleDeleteStatus = async (id) => {
    if (!window.confirm('Delete status?')) return;
    try {
      await API.delete(`/service-requests/statuses/${id}`);
      fetchStatuses();
    } catch (e) {
      alert('Error deleting status.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Services & Request Pipeline Manager</h1>
          <p className="text-xs text-textSecondary">Manage offered services and customizable service request statuses pipeline</p>
        </div>
        <button
          onClick={() => handleOpenServiceModal()}
          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold flex items-center space-x-1 shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Offered Services List */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">Offered Services</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {services.map((s) => (
            <div key={s.id} className="p-4 rounded-xl bg-bg border border-border flex justify-between items-start">
              <div className="space-y-1">
                <h4 className="font-bold text-text">{s.titleEn} ({s.titleTr})</h4>
                <p className="text-textSecondary line-clamp-2">{s.descriptionEn}</p>
              </div>
              <button onClick={() => handleOpenServiceModal(s)} className="p-1.5 rounded-lg bg-surface border border-border text-primary shrink-0">
                <Edit className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Customizable Service Request Pipeline Statuses */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">Customizable Service Status Pipeline</h3>
        <p className="text-xs text-textSecondary">Add, rename, or recolor service request stages</p>

        {/* Existing Status Badges */}
        <div className="flex flex-wrap gap-3">
          {statuses.map((st) => (
            <div
              key={st.id}
              className="px-3 py-1.5 rounded-xl text-white text-xs font-bold flex items-center space-x-2 shadow-sm"
              style={{ backgroundColor: st.color }}
            >
              <span>{st.nameEn} ({st.nameTr})</span>
              {!st.isDefault && (
                <button onClick={() => handleDeleteStatus(st.id)} className="hover:opacity-80">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add Status Form */}
        <form onSubmit={handleAddStatus} className="flex flex-wrap items-center gap-3 pt-3 border-t border-border text-xs">
          <input
            type="text"
            placeholder="Status Name (EN)"
            required
            value={newStatusEn}
            onChange={(e) => setNewStatusEn(e.target.value)}
            className="bg-bg border border-border rounded-xl p-2.5 text-text"
          />
          <input
            type="text"
            placeholder="Status Name (TR)"
            value={newStatusTr}
            onChange={(e) => setNewStatusTr(e.target.value)}
            className="bg-bg border border-border rounded-xl p-2.5 text-text"
          />
          <input
            type="color"
            value={newStatusColor}
            onChange={(e) => setNewStatusColor(e.target.value)}
            className="w-9 h-9 rounded-xl border border-border cursor-pointer"
          />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold">
            Add Pipeline Status
          </button>
        </form>
      </div>

      {/* Modal */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-text text-sm">{editingServiceId ? 'Edit Service' : 'Add Service'}</h3>
              <button onClick={() => setIsServiceModalOpen(false)}><X className="w-5 h-5 text-textSecondary" /></button>
            </div>

            <form onSubmit={handleServiceSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold mb-1">Title (English)</label>
                <input type="text" required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div>
                <label className="block font-semibold mb-1">Title (Turkish)</label>
                <input type="text" required value={titleTr} onChange={(e) => setTitleTr(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description (English)</label>
                <textarea rows={2} required value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description (Turkish)</label>
                <textarea rows={2} required value={descriptionTr} onChange={(e) => setDescriptionTr(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div>
                <label className="block font-semibold mb-1">Icon Type</label>
                <select value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text">
                  <option value="Code">Code (Website)</option>
                  <option value="Layers">Layers (Full-Stack)</option>
                  <option value="Video">Video (No Music Editing)</option>
                  <option value="Presentation">Presentation (Slides)</option>
                </select>
              </div>

              <button type="submit" className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-90">
                Save Service
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
