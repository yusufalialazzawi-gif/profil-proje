import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, CheckCircle } from 'lucide-react';
import API from '../../services/api';

const VIDEO_CATEGORIES = [
  'الموشن جرافيك والإعلانات',
  'تطوير المواقع',
  'الذكاء الاصطناعي والبرمجة',
  'البنية التحتية والاستضافة',
  'استراتيجيات ونصائح',
];

export default function VideosManager() {
  const [videos, setVideos] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const [titleAr, setTitleAr] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [classification, setClassification] = useState('short');
  const [category, setCategory] = useState(VIDEO_CATEGORIES[0]);
  const [duration, setDuration] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');

  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  useEffect(() => {
    fetchAdminVideos();
  }, []);

  const flashMsg = (text) => {
    setStatusMsg(text);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const fetchAdminVideos = () => {
    API.get('/videos/admin').then((res) => setVideos(res.data)).catch(() => {});
  };

  const handleOpenModal = (vid = null) => {
    if (vid) {
      setEditingId(vid.id);
      setTitleAr(vid.titleAr || vid.titleEn || '');
      setDescriptionAr(vid.descriptionAr || vid.descriptionEn || '');
      setClassification(vid.classification || 'short');
      setCategory(vid.category || VIDEO_CATEGORIES[0]);
      setDuration(vid.duration ? String(vid.duration) : '');
      setIsFeatured(Boolean(vid.isFeatured));
      setExternalUrl(vid.externalUrl || '');
    } else {
      setEditingId(null);
      setTitleAr('');
      setDescriptionAr('');
      setClassification('short');
      setCategory(VIDEO_CATEGORIES[0]);
      setDuration('');
      setIsFeatured(false);
      setExternalUrl('');
    }
    setVideoFile(null);
    setThumbnailFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    const safeTitle = titleAr.trim() || 'فيديو جديد';
    formData.append('titleAr', safeTitle);
    formData.append('titleEn', safeTitle);
    formData.append('titleTr', safeTitle);
    formData.append('descriptionAr', descriptionAr);
    formData.append('descriptionEn', descriptionAr);
    formData.append('descriptionTr', descriptionAr);
    formData.append('classification', classification);
    formData.append('category', category);
    if (duration !== '') formData.append('duration', duration);
    formData.append('isFeatured', String(isFeatured));
    if (externalUrl) formData.append('externalUrl', externalUrl);

    if (videoFile) formData.append('videoFile', videoFile);
    if (thumbnailFile) formData.append('thumbnailFile', thumbnailFile);

    try {
      if (editingId) {
        await API.put(`/videos/admin/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        flashMsg('تم تحديث الفيديو بنجاح.');
      } else {
        await API.post('/videos/admin', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        flashMsg('تمت إضافة الفيديو بنجاح.');
      }
      setIsModalOpen(false);
      fetchAdminVideos();
    } catch {
      alert('حدث خطأ أثناء حفظ الفيديو. تأكد من رفع ملف فيديو أو إدخال رابط عند الإضافة.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف هذا الفيديو؟')) return;
    try {
      await API.delete(`/videos/admin/${id}`);
      flashMsg('تم حذف الفيديو.');
      fetchAdminVideos();
    } catch {
      alert('حدث خطأ أثناء حذف الفيديو.');
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-text">إدارة الفيديوهات</h1>
          <p className="text-xs text-textSecondary mt-1">
            أضف أو عدّل أو احذف فيديوهاتك بسهولة — الحقول الإضافية اختيارية بالكامل
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleOpenModal()}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-95 flex items-center gap-1.5 shadow-md self-start"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة فيديو</span>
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
                <th className="p-3.5 text-start">المعاينة</th>
                <th className="p-3.5 text-start">العنوان</th>
                <th className="p-3.5 text-start">التصنيف</th>
                <th className="p-3.5 text-start">مميز</th>
                <th className="p-3.5 text-end">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {videos.map((v) => (
                <tr key={v.id} className="hover:bg-bg/50">
                  <td className="p-3.5">
                    <img
                      src={v.thumbnailUrl || '/profile.webp'}
                      alt={v.titleAr || v.titleEn}
                      className="w-12 h-14 object-cover rounded-lg border border-border"
                    />
                  </td>
                  <td className="p-3.5 font-bold">{v.titleAr || v.titleEn}</td>
                  <td className="p-3.5 text-textSecondary">{v.category || 'عام'}</td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        v.isFeatured ? 'bg-amber-500/15 text-amber-500' : 'text-textSecondary'
                      }`}
                    >
                      {v.isFeatured ? 'نعم' : 'لا'}
                    </span>
                  </td>
                  <td className="p-3.5 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(v)}
                        title="تعديل"
                        className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(v.id)}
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
            className="relative max-w-xl w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-text text-sm">
                {editingId ? 'تعديل الفيديو' : 'إضافة فيديو جديد'}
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
                <label className="block font-semibold mb-1 text-textSecondary">عنوان الفيديو</label>
                <input
                  type="text"
                  placeholder="اكتب عنوان الفيديو بالعربية"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">الوصف (اختياري)</label>
                <textarea
                  rows={2}
                  placeholder="وصف مختصر للفيديو..."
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
                    {VIDEO_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">المدة بالثواني (اختياري)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="مثال: 45"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">رفع ملف فيديو (اختياري عند التعديل)</label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files[0])}
                    className="w-full bg-bg border border-border rounded-xl p-2 text-text"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-textSecondary">صورة معاينة مخصصة (اختياري)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setThumbnailFile(e.target.files[0])}
                    className="w-full bg-bg border border-border rounded-xl p-2 text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-textSecondary">أو رابط فيديو خارجي (اختياري)</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <span className="font-semibold text-text">عرض في قسم الفيديوهات المميزة</span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-95"
              >
                حفظ التغييرات
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
