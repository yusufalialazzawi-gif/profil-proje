import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, CheckCircle } from 'lucide-react';
import API from '../../services/api';

export default function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const [titleAr, setTitleAr] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [category, setCategory] = useState('Full-Stack');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [features, setFeatures] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  const [featuredImageFile, setFeaturedImageFile] = useState(null);

  useEffect(() => {
    fetchAdminProjects();
  }, []);

  const flashMsg = (text) => {
    setStatusMsg(text);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const fetchAdminProjects = () => {
    API.get('/projects/admin').then((res) => setProjects(res.data)).catch(() => {});
  };

  const handleOpenModal = (proj = null) => {
    if (proj) {
      setEditingId(proj.id);
      setTitleAr(proj.titleAr || proj.titleEn || '');
      setDescriptionAr(proj.descriptionAr || proj.descriptionEn || '');
      setCategory(proj.category || 'Full-Stack');
      setLiveUrl(proj.liveUrl || '');
      setGithubUrl(proj.githubUrl || '');

      let techStr = '';
      try {
        techStr = JSON.parse(proj.technologies).join(', ');
      } catch {
        techStr = proj.technologies || '';
      }
      setTechnologies(techStr);

      let featStr = '';
      try {
        featStr = JSON.parse(proj.features).join(', ');
      } catch {
        featStr = proj.features || '';
      }
      setFeatures(featStr);

      setIsFeatured(Boolean(proj.isFeatured));
    } else {
      setEditingId(null);
      setTitleAr('');
      setDescriptionAr('');
      setCategory('Full-Stack');
      setLiveUrl('');
      setGithubUrl('');
      setTechnologies('');
      setFeatures('');
      setIsFeatured(false);
    }
    setFeaturedImageFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    const safeTitle = titleAr.trim() || 'مشروع جديد';
    formData.append('titleAr', safeTitle);
    formData.append('titleEn', safeTitle);
    formData.append('titleTr', safeTitle);
    formData.append('descriptionAr', descriptionAr);
    formData.append('descriptionEn', descriptionAr);
    formData.append('descriptionTr', descriptionAr);
    formData.append('category', category);
    formData.append('liveUrl', liveUrl);
    formData.append('githubUrl', githubUrl);
    formData.append('technologies', technologies);
    formData.append('features', features);
    formData.append('isFeatured', String(isFeatured));

    if (featuredImageFile) formData.append('featuredImage', featuredImageFile);

    try {
      if (editingId) {
        await API.put(`/projects/admin/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        flashMsg('تم تحديث المشروع بنجاح.');
      } else {
        await API.post('/projects/admin', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        flashMsg('تمت إضافة المشروع بنجاح.');
      }
      setIsModalOpen(false);
      fetchAdminProjects();
    } catch {
      alert('حدث خطأ أثناء حفظ المشروع.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف هذا المشروع؟')) return;
    try {
      await API.delete(`/projects/admin/${id}`);
      flashMsg('تم حذف المشروع.');
      fetchAdminProjects();
    } catch {
      alert('حدث خطأ أثناء حذف المشروع.');
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-text">إدارة المشاريع</h1>
          <p className="text-xs text-textSecondary mt-1">
            أضف أو عدّل أو احذف مشاريعك — يمكنك تعديل أي حقل فقط دون إجبارك على ملء البقية
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-95 flex items-center gap-1.5 shadow-md self-start"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مشروع</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5 text-start">الصورة</th>
                <th className="p-3.5 text-start">العنوان</th>
                <th className="p-3.5 text-start">التصنيف</th>
                <th className="p-3.5 text-start">مميز</th>
                <th className="p-3.5 text-end">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-bg/50">
                  <td className="p-3.5">
                    <img
                      src={p.featuredImage || '/profile.webp'}
                      alt={p.titleAr || p.titleEn}
                      className="w-12 h-10 object-cover rounded-lg border border-border"
                    />
                  </td>
                  <td className="p-3.5 font-bold">{p.titleAr || p.titleEn}</td>
                  <td className="p-3.5 text-textSecondary">{p.category}</td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.isFeatured ? 'bg-amber-500/15 text-amber-500' : 'text-textSecondary'
                      }`}
                    >
                      {p.isFeatured ? 'نعم' : 'لا'}
                    </span>
                  </td>
                  <td className="p-3.5 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(p)}
                        title="تعديل"
                        className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        title="حذف"
                        className="p-2 rounded-xl bg-surface border border-border text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-xs"
          >
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-text text-sm">
                {editingId ? 'تعديل المشروع' : 'إضافة مشروع جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-textSecondary hover:text-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold mb-1 text-textSecondary">عنوان المشروع</label>
                <input
                  type="text"
                  placeholder="اكتب اسم المشروع بالعربية"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">الوصف (اختياري)</label>
                <textarea
                  rows={3}
                  placeholder="وصف مختصر للمشروع..."
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">التصنيف</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                  >
                    <option value="Full-Stack">تطبيقات متكاملة (Full-Stack)</option>
                    <option value="Web">مواقع ويب (Web)</option>
                    <option value="Video">فيديو وموشن (Video)</option>
                    <option value="Presentation">عروض تقديمية</option>
                    <option value="Other">أخرى</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">صورة المشروع (اختياري)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFeaturedImageFile(e.target.files[0])}
                    className="w-full bg-bg border border-border rounded-xl p-2 text-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">رابط المعاينة (اختياري)</label>
                  <input
                    type="text"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">رابط GitHub (اختياري)</label>
                  <input
                    type="text"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">التقنيات (افصل بينها بفاصلة — اختياري)</label>
                <input
                  type="text"
                  placeholder="React.js, Node.js, SQLite"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">المميزات (افصل بينها بفاصلة — اختياري)</label>
                <input
                  type="text"
                  value={features}
                  onChange={(e) => setFeatures(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span className="font-semibold text-text">عرض في المشاريع المميزة بالصفحة الرئيسية</span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-95"
              >
                حفظ المشروع
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
