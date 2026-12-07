import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, Award } from 'lucide-react';
import API from '../../services/api';

export default function SkillsAndResumeManager() {
  const [skills, setSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [activeTab, setActiveTab] = useState('skills');

  // New Skill form
  const [skillName, setSkillName] = useState('');
  const [proficiency, setProficiency] = useState(85);
  const [category, setCategory] = useState('Frontend');

  // New Experience form
  const [company, setCompany] = useState('');
  const [jobTitleEn, setJobTitleEn] = useState('');
  const [jobTitleTr, setJobTitleTr] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expDescEn, setExpDescEn] = useState('');
  const [expDescTr, setExpDescTr] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    API.get('/meta/skills/admin').then((res) => setSkills(res.data)).catch(() => {});
    API.get('/meta/resume/public').then((res) => {
      setExperiences(res.data.experiences || []);
      setEducation(res.data.education || []);
    }).catch(() => {});
    API.get('/meta/certificates/admin').then((res) => setCertificates(res.data)).catch(() => {});
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!skillName) return;
    try {
      await API.post('/meta/skills/admin', { name: skillName, proficiency, category });
      setSkillName('');
      fetchData();
    } catch (e) {
      alert('Error creating skill.');
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await API.delete(`/meta/skills/admin/${id}`);
      fetchData();
    } catch (e) {
      alert('Error deleting skill.');
    }
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    try {
      await API.post('/meta/experience/admin', {
        company,
        jobTitleEn,
        jobTitleTr,
        startDate,
        endDate,
        descriptionEn: expDescEn,
        descriptionTr: expDescTr,
      });
      setCompany('');
      setJobTitleEn('');
      setJobTitleTr('');
      setExpDescEn('');
      setExpDescTr('');
      fetchData();
    } catch (e) {
      alert('Error creating experience.');
    }
  };

  const handleDeleteExperience = async (id) => {
    try {
      await API.delete(`/meta/experience/admin/${id}`);
      fetchData();
    } catch (e) {
      alert('Error deleting experience.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Skills, Resume & Certificates Manager</h1>
          <p className="text-xs text-textSecondary">Manage skills, experience timeline, and certificate achievements</p>
        </div>

        <div className="flex bg-surface border border-border p-1 rounded-xl text-xs font-bold">
          <button onClick={() => setActiveTab('skills')} className={`px-3 py-1.5 rounded-lg ${activeTab === 'skills' ? 'bg-primary text-white' : 'text-textSecondary'}`}>
            Skills
          </button>
          <button onClick={() => setActiveTab('experience')} className={`px-3 py-1.5 rounded-lg ${activeTab === 'experience' ? 'bg-primary text-white' : 'text-textSecondary'}`}>
            Experience
          </button>
          <button onClick={() => setActiveTab('certificates')} className={`px-3 py-1.5 rounded-lg ${activeTab === 'certificates' ? 'bg-primary text-white' : 'text-textSecondary'}`}>
            Certificates
          </button>
        </div>
      </div>

      {activeTab === 'skills' && (
        <div className="space-y-6">
          {/* Add Skill */}
          <form onSubmit={handleAddSkill} className="p-4 bg-card border border-border rounded-2xl flex flex-wrap gap-3 text-xs items-center">
            <input
              type="text"
              placeholder="Skill Name (e.g. React.js)"
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              className="bg-bg border border-border rounded-xl p-2.5 text-text flex-1"
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-bg border border-border rounded-xl p-2.5 text-text">
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Tools">Tools</option>
              <option value="Video Editing">Video Editing</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="number"
              min={1}
              max={100}
              value={proficiency}
              onChange={(e) => setProficiency(Number(e.target.value))}
              className="w-20 bg-bg border border-border rounded-xl p-2.5 text-text"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-primary text-white font-bold">Add Skill</button>
          </form>

          {/* List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {skills.map((s) => (
              <div key={s.id} className="p-4 rounded-xl bg-card border border-border flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-text">{s.name}</h4>
                  <span className="text-[10px] text-textSecondary">{s.category} • {s.proficiency}%</span>
                </div>
                <button onClick={() => handleDeleteSkill(s.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'experience' && (
        <div className="space-y-6">
          <form onSubmit={handleAddExperience} className="p-6 bg-card border border-border rounded-2xl space-y-4 text-xs">
            <h3 className="font-bold text-text text-sm">Add Work Experience</h3>
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Company Name" required value={company} onChange={(e) => setCompany(e.target.value)} className="bg-bg border border-border rounded-xl p-2.5 text-text" />
              <input type="text" placeholder="Job Title (EN)" required value={jobTitleEn} onChange={(e) => setJobTitleEn(e.target.value)} className="bg-bg border border-border rounded-xl p-2.5 text-text" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Start Date (e.g. Jan 2025)" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-bg border border-border rounded-xl p-2.5 text-text" />
              <input type="text" placeholder="End Date (e.g. Present)" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-bg border border-border rounded-xl p-2.5 text-text" />
            </div>
            <textarea rows={2} placeholder="Description (EN)" value={expDescEn} onChange={(e) => setExpDescEn(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold">Add Experience</button>
          </form>

          <div className="space-y-3 text-xs">
            {experiences.map((exp) => (
              <div key={exp.id} className="p-4 rounded-xl bg-card border border-border flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-text">{exp.jobTitleEn} at {exp.company}</h4>
                  <span className="text-[10px] text-primary font-semibold">{exp.startDate} - {exp.endDate || 'Present'}</span>
                </div>
                <button onClick={() => handleDeleteExperience(exp.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
