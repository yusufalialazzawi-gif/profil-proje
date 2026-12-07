import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, CheckCircle } from 'lucide-react';
import API from '../../services/api';

export default function ServicesManager() {
  const [services, setServices] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [titleAr, setTitleAr] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [icon, setIcon] = useState('Code');

  // Status Pipeline State
  const [newStatusName, setNewStatusName] = useState('');
  const [newStatusColor, setNewStatusColor] = useState('#3b82f6');

  const flashMsg = (text) => {
    setStatusMsg(text);
    setTimeout(() => setStatusMsg(''), 3000);
  };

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
      setTitleAr(s.titleAr || s.titleEn || '');
      setDescriptionAr(s.descriptionAr || s.descriptionEn || '');
      setIcon(s.icon || 'Code');
    } else {
      setEditingServiceId(null);
      setTitleAr('');
      setDescriptionAr('');
      setIcon('Code');
    }
    setIsServiceModalOpen(true);
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    const safeTitle = titleAr.trim() || 'خدمة جديدة';
    const payload = {
      titleAr: safeTitle,
      titleEn: safeTitle,
      titleTr: safeTitle,
      descriptionAr,
      descriptionEn: descriptionAr,
      descriptionTr: descriptionAr,
      icon,
    };
    try {
      if (editingServiceId) {
        await API.put(`/services/admin/${editingServiceId}`, payload);
        flashMsg('تم تحديث الخدمة بنجاح.');
      } else {
        await API.post('/services/admin', payload);
        flashMsg('تمت إضافة الخدمة بنجاح.');
      }
      setIsServiceModalOpen(false);
      fetchServices();
    } catch {
      alert('حدث خطأ أثناء حفظ الخدمة.');
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('هل تريد حذف هذه الخدمة؟')) return;
    try {
      await API.delete(`/services/admin/${id}`);
      flashMsg('تم حذف الخدمة.');
      fetchServices();
    } catch {
      alert('حدث خطأ أثناء حذف الخدمة.');
    }
  };

  const handleAddStatus = async (e) => {
    e.preventDefault();
    if (!newStatusName.trim()) return;
    try {
      await API.post('/service-requests/statuses', {
        nameEn: newStatusName.trim(),
        nameTr: newStatusName.trim(),
        color: newStatusColor,
        order: statuses.length + 1,
      });
      setNewStatusName('');
      flashMsg('تمت إضافة المرحلة.');
      fetchStatuses();
    } catch {
      alert('حدث خطأ أثناء إضافة المرحلة.');
    }
  };

  const handleDeleteStatus = async (id) => {
    if (!window.confirm('هل تريد حذف هذه المرحلة؟')) return;
    try {
      await API.delete(`/service-requests/statuses/${id}`);
      fetchStatuses();
    } catch {
      alert('حدث خطأ أثناء الحذف.');
    }
  };

  return (
    <div dir="rtl" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-text">إدارة الخدمات ومراحل الطلبات</h1>
          <p className="text-xs text-textSecondary mt-1">
            أضف أو عدّل أو احذف الخدمات المقدمة ومراحل متابعة طلبات العملاء
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenServiceModal()}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center gap-1.5 shadow-md self-start"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة خدمة</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Offered Services List with Edit & Delete */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">الخدمات الحالية</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {services.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-xl bg-bg border border-border flex justify-between items-start gap-3"
            >
              <div className="space-y-1 min-w-0">
                <h4 className="font-bold text-text">{s.titleAr || s.titleEn}</h4>
                <p className="text-textSecondary line-clamp-2">{s.descriptionAr || s.descriptionEn}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenServiceModal(s)}
                  title="تعديل"
                  className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteService(s.id)}
                  title="حذف"
                  className="p-2 rounded-xl bg-surface border border-border text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pipeline Statuses */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">مراحل حالة طلبات الخدمة</h3>
        <div className="flex flex-wrap gap-2.5">
          {statuses.map((st) => (
            <div
              key={st.id}
              className="px-3 py-1.5 rounded-xl text-white text-xs font-bold flex items-center gap-2 shadow-sm"
              style={{ backgroundColor: st.color }}
            >
              <span>{st.nameEn}</span>
              {!st.isDefault && (
                <button type="button" onClick={() => handleDeleteStatus(st.id)} className="hover:opacity-80">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddStatus} className="flex flex-wrap items-center gap-3 pt-3 border-t border-border text-xs">
          <input
            type="text"
            placeholder="اسم المرحلة الجديدة"
            value={newStatusName}
            onChange={(e) => setNewStatusName(e.target.value)}
            className="bg-bg border border-border rounded-xl p-2.5 text-text flex-1 min-w-[200px]"
          />
          <input
            type="color"
            value={newStatusColor}
            onChange={(e) => setNewStatusColor(e.target.value)}
            className="w-10 h-10 rounded-xl border border-border cursor-pointer"
          />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold">
            إضافة مرحلة
          </button>
        </form>
      </div>

      {/* Service Modal */}
      {isServiceModalOpen && (
        <div
          onClick={() => setIsServiceModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-text text-sm">
                {editingServiceId ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}
              </h3>
              <button type="button" onClick={() => setIsServiceModalOpen(false)}>
                <X className="w-5 h-5 text-textSecondary" />
              </button>
            </div>

            <form onSubmit={handleServiceSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold mb-1 text-textSecondary">اسم الخدمة</label>
                <input
                  type="text"
                  placeholder="مثال: تطوير المواقع الإلكترونية"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">الوصف (اختياري)</label>
                <textarea
                  rows={3}
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">الأيقونة</label>
                <select
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                >
                  <option value="Code">برمجة ومواقع (Code)</option>
                  <option value="Layers">أنظمة متكاملة (Layers)</option>
                  <option value="Video">مونتاج وموشن (Video)</option>
                  <option value="Presentation">عروض تقديمية (Presentation)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-95"
              >
                حفظ الخدمة
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
