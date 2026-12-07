import React, { useState, useEffect } from 'react';
import { Save, CheckCircle, Eye, EyeOff, MoveUp, MoveDown } from 'lucide-react';
import API from '../../services/api';

export default function ContentEditor() {
  const [hero, setHero] = useState({
    nameAr: 'سيف',
    name: 'Sayif',
    titleAr: '',
    bioAr: '',
    programmingStartYear: '2025',
    profileImage: '/profile.webp',
  });

  const [about, setAbout] = useState({
    titleAr: '',
    subtitleAr: '',
    bioAr: '',
    approachAr: '',
    goalsAr: '',
  });

  const [sections, setSections] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/content/settings')
      .then((res) => {
        const data = res.data;
        if (data.hero_content) setHero((prev) => ({ ...prev, ...data.hero_content }));
        if (data.about_content) setAbout((prev) => ({ ...prev, ...data.about_content }));
        if (data.section_config) setSections(data.section_config);
      })
      .catch(() => {});
  }, []);

  const flashMsg = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3500);
  };

  const handleSaveHero = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/hero_content', { value: hero });
      flashMsg('تم حفظ نصوص القسم الرئيسي بنجاح.');
    } catch {
      alert('حدث خطأ أثناء حفظ القسم الرئيسي.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAbout = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/about_content', { value: about });
      flashMsg('تم حفظ نصوص صفحة "عني" بنجاح.');
    } catch {
      alert('حدث خطأ أثناء حفظ صفحة عني.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSections = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/section_config', { value: sections });
      flashMsg('تم حفظ ترتيب وظهور الأقسام بنجاح.');
    } catch {
      alert('حدث خطأ أثناء حفظ الأقسام.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSectionVisibility = (index) => {
    const updated = [...sections];
    updated[index].isVisible = !updated[index].isVisible;
    setSections(updated);
  };

  const moveSection = (index, direction) => {
    const updated = [...sections];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= updated.length) return;
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    updated.forEach((s, idx) => (s.order = idx + 1));
    setSections(updated);
  };

  return (
    <div dir="rtl" className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-text">محرر محتوى الموقع</h1>
        <p className="text-xs text-textSecondary mt-1">
          عدّل النصوص العربية وترتيب الأقسام مباشرة — يمكنك تعديل أي حقل تريده فقط
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Hero Content Form (Arabic only) */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">القسم الرئيسي (الواجهة الأولى)</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-textSecondary mb-1">الاسم</label>
            <input
              type="text"
              value={hero.nameAr || ''}
              onChange={(e) => setHero({ ...hero, nameAr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div>
            <label className="block font-semibold text-textSecondary mb-1">سنة البداية</label>
            <input
              type="text"
              value={hero.programmingStartYear || ''}
              onChange={(e) => setHero({ ...hero, programmingStartYear: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">المسمى الوظيفي / العنوان</label>
            <input
              type="text"
              value={hero.titleAr || ''}
              onChange={(e) => setHero({ ...hero, titleAr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">النبذة التعريفية</label>
            <textarea
              rows={3}
              value={hero.bioAr || ''}
              onChange={(e) => setHero({ ...hero, bioAr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveHero}
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-95 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>حفظ القسم الرئيسي</span>
        </button>
      </div>

      {/* About Section Form (Arabic only) */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">صفحة "نبذة عني"</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-textSecondary mb-1">العنوان</label>
            <input
              type="text"
              value={about.titleAr || ''}
              onChange={(e) => setAbout({ ...about, titleAr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>
          <div>
            <label className="block font-semibold text-textSecondary mb-1">العنوان الفرعي</label>
            <input
              type="text"
              value={about.subtitleAr || ''}
              onChange={(e) => setAbout({ ...about, subtitleAr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-textSecondary mb-1">السيرة والنبذة</label>
            <textarea
              rows={4}
              value={about.bioAr || ''}
              onChange={(e) => setAbout({ ...about, bioAr: e.target.value })}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveAbout}
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-95 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>حفظ صفحة عني</span>
        </button>
      </div>

      {/* Section Order & Visibility Controls */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">ترتيب وظهور أقسام الموقع</h3>

        <div className="space-y-2 text-xs">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-3.5 rounded-xl bg-bg border border-border flex items-center justify-between"
            >
              <span className="font-bold text-text">{sec.nameAr || sec.nameEn}</span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-surface border border-border text-textSecondary hover:text-text disabled:opacity-40"
                >
                  <MoveUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="p-1.5 rounded-lg bg-surface border border-border text-textSecondary hover:text-text disabled:opacity-40"
                >
                  <MoveDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(idx)}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                    sec.isVisible
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                  }`}
                >
                  {sec.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.isVisible ? 'ظاهر' : 'مخفي'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSaveSections}
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-95 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>حفظ إعدادات الأقسام</span>
        </button>
      </div>
    </div>
  );
}
