import React, { useState, useEffect } from 'react';
import { Trash2, Edit, Save, X, CheckCircle, Plus } from 'lucide-react';
import API from '../../services/api';

const SKILL_CATEGORIES = [
  { value: 'Frontend', label: 'الواجهات الأمامية (Frontend)' },
  { value: 'Backend', label: 'الواجهات الخلفية (Backend)' },
  { value: 'Database', label: 'قواعد البيانات (Database)' },
  { value: 'Video Editing', label: 'المونتاج والموشن جرافيك' },
  { value: 'Tools', label: 'الأدوات والتصميم' },
  { value: 'Other', label: 'أخرى' },
];

export default function SkillsAndResumeManager() {
  const [skills, setSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [activeTab, setActiveTab] = useState('skills');
  const [statusMsg, setStatusMsg] = useState('');

  // Skill Add/Edit state
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillName, setSkillName] = useState('');
  const [proficiency, setProficiency] = useState(85);
  const [category, setCategory] = useState('Frontend');

  // Experience Add/Edit state (Arabic only, all optional)
  const [editingExpId, setEditingExpId] = useState(null);
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expDesc, setExpDesc] = useState('');

  // Education Add/Edit state
  const [editingEduId, setEditingEduId] = useState(null);
  const [institution, setInstitution] = useState('');
  const [degree, setDegree] = useState('');
  const [eduStart, setEduStart] = useState('');
  const [eduEnd, setEduEnd] = useState('');
  const [eduDesc, setEduDesc] = useState('');

  // Certificate Add/Edit state
  const [editingCertId, setEditingCertId] = useState(null);
  const [certTitle, setCertTitle] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certVerifyUrl, setCertVerifyUrl] = useState('');

  const flashMsg = (text) => {
    setStatusMsg(text);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    API.get('/meta/skills/admin').then((res) => setSkills(res.data)).catch(() => {});
    API.get('/meta/resume/public')
      .then((res) => {
        setExperiences(res.data.experiences || []);
        setEducation(res.data.education || []);
      })
      .catch(() => {});
    API.get('/meta/certificates/admin').then((res) => setCertificates(res.data)).catch(() => {});
  };

  // --- SKILLS ---
  const startEditSkill = (s) => {
    setEditingSkillId(s.id);
    setSkillName(s.name || '');
    setCategory(s.category || 'Frontend');
    setProficiency(Number(s.proficiency) || 0);
  };

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillName('');
    setCategory('Frontend');
    setProficiency(85);
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: skillName.trim() || 'مهارة جديدة',
        proficiency: Number(proficiency),
        category,
      };
      if (editingSkillId) {
        await API.put(`/meta/skills/admin/${editingSkillId}`, payload);
        flashMsg('تم تحديث المهارة بنجاح.');
      } else {
        await API.post('/meta/skills/admin', payload);
        flashMsg('تمت إضافة المهارة بنجاح.');
      }
      resetSkillForm();
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حفظ المهارة.');
    }
  };

  const handleDeleteSkill = async (id) => {
    if (!window.confirm('هل تريد حذف هذه المهارة؟')) return;
    try {
      await API.delete(`/meta/skills/admin/${id}`);
      if (editingSkillId === id) resetSkillForm();
      flashMsg('تم حذف المهارة.');
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حذف المهارة.');
    }
  };

  // --- EXPERIENCE ---
  const startEditExp = (exp) => {
    setEditingExpId(exp.id);
    setCompany(exp.company || '');
    setJobTitle(exp.jobTitleEn || '');
    setStartDate(exp.startDate || '');
    setEndDate(exp.endDate || '');
    setExpDesc(exp.descriptionEn || '');
  };

  const resetExpForm = () => {
    setEditingExpId(null);
    setCompany('');
    setJobTitle('');
    setStartDate('');
    setEndDate('');
    setExpDesc('');
  };

  const handleSaveExperience = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        company,
        jobTitleAr: jobTitle,
        jobTitleEn: jobTitle,
        jobTitleTr: jobTitle,
        startDate,
        endDate,
        descriptionAr: expDesc,
        descriptionEn: expDesc,
        descriptionTr: expDesc,
      };
      if (editingExpId) {
        await API.put(`/meta/experience/admin/${editingExpId}`, payload);
        flashMsg('تم تحديث الخبرة بنجاح.');
      } else {
        await API.post('/meta/experience/admin', payload);
        flashMsg('تمت إضافة الخبرة بنجاح.');
      }
      resetExpForm();
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حفظ الخبرة.');
    }
  };

  const handleDeleteExperience = async (id) => {
    if (!window.confirm('هل تريد حذف هذه الخبرة؟')) return;
    try {
      await API.delete(`/meta/experience/admin/${id}`);
      if (editingExpId === id) resetExpForm();
      flashMsg('تم حذف الخبرة.');
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حذف الخبرة.');
    }
  };

  // --- EDUCATION ---
  const startEditEdu = (edu) => {
    setEditingEduId(edu.id);
    setInstitution(edu.institution || '');
    setDegree(edu.degreeEn || '');
    setEduStart(edu.startDate || '');
    setEduEnd(edu.endDate || '');
    setEduDesc(edu.descriptionEn || '');
  };

  const resetEduForm = () => {
    setEditingEduId(null);
    setInstitution('');
    setDegree('');
    setEduStart('');
    setEduEnd('');
    setEduDesc('');
  };

  const handleSaveEducation = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        institution,
        degreeAr: degree,
        degreeEn: degree,
        degreeTr: degree,
        startDate: eduStart,
        endDate: eduEnd,
        descriptionAr: eduDesc,
        descriptionEn: eduDesc,
        descriptionTr: eduDesc,
      };
      if (editingEduId) {
        await API.put(`/meta/education/admin/${editingEduId}`, payload);
        flashMsg('تم تحديث التعليم بنجاح.');
      } else {
        await API.post('/meta/education/admin', payload);
        flashMsg('تمت إضافة المؤهل التعليمي بنجاح.');
      }
      resetEduForm();
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حفظ التعليم.');
    }
  };

  const handleDeleteEducation = async (id) => {
    if (!window.confirm('هل تريد حذف هذا السجل التعليمي؟')) return;
    try {
      await API.delete(`/meta/education/admin/${id}`);
      if (editingEduId === id) resetEduForm();
      flashMsg('تم حذف السجل التعليمي.');
      fetchData();
    } catch {
      alert('حدث خطأ أثناء الحذف.');
    }
  };

  // --- CERTIFICATES ---
  const startEditCert = (cert) => {
    setEditingCertId(cert.id);
    setCertTitle(cert.titleEn || '');
    setCertOrg(cert.organization || '');
    setCertDate(cert.issueDate || '');
    setCertVerifyUrl(cert.verifyUrl || '');
  };

  const resetCertForm = () => {
    setEditingCertId(null);
    setCertTitle('');
    setCertOrg('');
    setCertDate('');
    setCertVerifyUrl('');
  };

  const handleSaveCertificate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        titleAr: certTitle,
        titleEn: certTitle,
        titleTr: certTitle,
        organization: certOrg,
        issueDate: certDate,
        verifyUrl: certVerifyUrl,
      };
      if (editingCertId) {
        await API.put(`/meta/certificates/admin/${editingCertId}`, payload);
        flashMsg('تم تحديث الشهادة بنجاح.');
      } else {
        await API.post('/meta/certificates/admin', payload);
        flashMsg('تمت إضافة الشهادة بنجاح.');
      }
      resetCertForm();
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حفظ الشهادة.');
    }
  };

  const handleDeleteCertificate = async (id) => {
    if (!window.confirm('هل تريد حذف هذه الشهادة؟')) return;
    try {
      await API.delete(`/meta/certificates/admin/${id}`);
      if (editingCertId === id) resetCertForm();
      flashMsg('تم حذف الشهادة.');
      fetchData();
    } catch {
      alert('حدث خطأ أثناء حذف الشهادة.');
    }
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-text">إدارة المهارات والسيرة والشهادات</h1>
          <p className="text-xs text-textSecondary mt-1">
            يمكنك إضافة أو تعديل أو حذف أي عنصر بسهولة — جميع الحقول مرنة وغير إجبارية
          </p>
        </div>

        <div className="flex flex-wrap bg-surface border border-border p-1 rounded-xl text-xs font-bold gap-1">
          {[
            { id: 'skills', label: `المهارات (${skills.length})` },
            { id: 'experience', label: `الخبرات (${experiences.length})` },
            { id: 'education', label: `التعليم (${education.length})` },
            { id: 'certificates', label: `الشهادات (${certificates.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === tab.id ? 'bg-primary text-white' : 'text-textSecondary hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* SKILLS TAB */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSkill}
            className="p-5 bg-surface border border-border rounded-2xl space-y-4 text-xs shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-text text-sm">
                {editingSkillId ? 'تعديل مهارة حالية' : 'إضافة مهارة جديدة'}
              </h3>
              {editingSkillId && (
                <button
                  type="button"
                  onClick={resetSkillForm}
                  className="text-textSecondary hover:text-text flex items-center gap-1 text-xs"
                >
                  <X className="w-4 h-4" /> إلغاء التعديل
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label className="block font-semibold text-textSecondary mb-1">اسم المهارة</label>
                <input
                  type="text"
                  placeholder="مثال: HTML5 & CSS"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-semibold text-textSecondary mb-1">التصنيف</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-textSecondary mb-1">
                  النسبة ({proficiency}%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={proficiency}
                  onChange={(e) => setProficiency(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text tabular-nums focus:outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-primary text-white font-bold flex items-center justify-center gap-1.5 hover:opacity-95"
                >
                  {editingSkillId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingSkillId ? 'حفظ التعديل' : 'إضافة'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Skills Grid with BOTH Edit & Delete buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {skills.map((s) => (
              <div
                key={s.id}
                className={`p-4 rounded-2xl bg-card border transition-colors flex items-center justify-between gap-3 ${
                  editingSkillId === s.id ? 'border-primary ring-2 ring-primary/20' : 'border-border'
                }`}
              >
                <div className="min-w-0">
                  <h4 className="font-bold text-text truncate">{s.name}</h4>
                  <span className="text-[11px] text-textSecondary tabular-nums">
                    {s.category} • {s.proficiency}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditSkill(s)}
                    title="تعديل المهارة"
                    className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(s.id)}
                    title="حذف المهارة"
                    className="p-2 rounded-xl bg-surface border border-border text-rose-500 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EXPERIENCE TAB */}
      {activeTab === 'experience' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveExperience}
            className="p-6 bg-surface border border-border rounded-2xl space-y-4 text-xs shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-text text-sm">
                {editingExpId ? 'تعديل خبرة عملية' : 'إضافة خبرة عملية جديدة'}
              </h3>
              {editingExpId && (
                <button
                  type="button"
                  onClick={resetExpForm}
                  className="text-textSecondary hover:text-text flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> إلغاء التعديل
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">المسمى الوظيفي</label>
                <input
                  type="text"
                  placeholder="مثال: مطور مواقع Full-Stack"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1">اسم الشركة أو الجهة (اختياري)</label>
                <input
                  type="text"
                  placeholder="مثال: عمل حر / شركة تقنية"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">تاريخ البداية (اختياري)</label>
                <input
                  type="text"
                  placeholder="مثال: يناير 2025"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1">تاريخ النهاية (اختياري)</label>
                <input
                  type="text"
                  placeholder="مثال: حتى الآن"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1">الوصف (اختياري)</label>
              <textarea
                rows={2}
                placeholder="اكتب نبذة مختصرة عن المهام والإنجازات..."
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{editingExpId ? 'حفظ التعديلات' : 'إضافة الخبرة'}</span>
            </button>
          </form>

          <div className="space-y-3 text-xs">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="p-4 rounded-2xl bg-card border border-border flex justify-between items-start gap-3"
              >
                <div className="space-y-1">
                  <h4 className="font-bold text-text">
                    {exp.jobTitleEn} {exp.company ? `— ${exp.company}` : ''}
                  </h4>
                  <span className="text-[11px] text-primary font-semibold block">
                    {exp.startDate} {exp.endDate ? `– ${exp.endDate}` : ''}
                  </span>
                  {exp.descriptionEn && (
                    <p className="text-textSecondary leading-relaxed">{exp.descriptionEn}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditExp(exp)}
                    className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteExperience(exp.id)}
                    className="p-2 rounded-xl bg-surface border border-border text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EDUCATION TAB */}
      {activeTab === 'education' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveEducation}
            className="p-6 bg-surface border border-border rounded-2xl space-y-4 text-xs shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-text text-sm">
                {editingEduId ? 'تعديل سجل تعليمي' : 'إضافة مؤهل تعليمي'}
              </h3>
              {editingEduId && (
                <button
                  type="button"
                  onClick={resetEduForm}
                  className="text-textSecondary hover:text-text flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> إلغاء التعديل
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">التخصص / الشهادة</label>
                <input
                  type="text"
                  placeholder="مثال: هندسة الحاسوب"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1">الجامعة أو المؤسسة (اختياري)</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="سنة البداية (اختياري)"
                value={eduStart}
                onChange={(e) => setEduStart(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
              <input
                type="text"
                placeholder="سنة التخرج أو مستمر (اختياري)"
                value={eduEnd}
                onChange={(e) => setEduEnd(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>

            <textarea
              rows={2}
              placeholder="ملاحظات إضافية (اختياري)"
              value={eduDesc}
              onChange={(e) => setEduDesc(e.target.value)}
              className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
            />

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{editingEduId ? 'حفظ التعديلات' : 'إضافة التعليم'}</span>
            </button>
          </form>

          <div className="space-y-3 text-xs">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="p-4 rounded-2xl bg-card border border-border flex justify-between items-start gap-3"
              >
                <div className="space-y-1">
                  <h4 className="font-bold text-text">
                    {edu.degreeEn} {edu.institution ? `— ${edu.institution}` : ''}
                  </h4>
                  <span className="text-[11px] text-accent font-semibold block">
                    {edu.startDate} {edu.endDate ? `– ${edu.endDate}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditEdu(edu)}
                    className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEducation(edu.id)}
                    className="p-2 rounded-xl bg-surface border border-border text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CERTIFICATES TAB */}
      {activeTab === 'certificates' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveCertificate}
            className="p-6 bg-surface border border-border rounded-2xl space-y-4 text-xs shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-text text-sm">
                {editingCertId ? 'تعديل شهادة' : 'إضافة شهادة جديدة'}
              </h3>
              {editingCertId && (
                <button
                  type="button"
                  onClick={resetCertForm}
                  className="text-textSecondary hover:text-text flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> إلغاء التعديل
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="اسم الشهادة"
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
              <input
                type="text"
                placeholder="الجهة المانحة (اختياري)"
                value={certOrg}
                onChange={(e) => setCertOrg(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
              <input
                type="text"
                placeholder="تاريخ الإصدار (اختياري)"
                value={certDate}
                onChange={(e) => setCertDate(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
              <input
                type="text"
                placeholder="رابط التحقق (اختياري)"
                value={certVerifyUrl}
                onChange={(e) => setCertVerifyUrl(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{editingCertId ? 'حفظ التعديلات' : 'إضافة الشهادة'}</span>
            </button>
          </form>

          <div className="space-y-3 text-xs">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="p-4 rounded-2xl bg-card border border-border flex justify-between items-center gap-3"
              >
                <div>
                  <h4 className="font-bold text-text">{cert.titleEn}</h4>
                  <span className="text-[11px] text-textSecondary">
                    {cert.organization} {cert.issueDate ? `• ${cert.issueDate}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditCert(cert)}
                    className="p-2 rounded-xl bg-surface border border-border text-primary hover:bg-primary/10"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCertificate(cert.id)}
                    className="p-2 rounded-xl bg-surface border border-border text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
