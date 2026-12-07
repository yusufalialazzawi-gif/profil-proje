import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, X, Upload } from 'lucide-react';
import API from '../../services/api';

export default function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [titleEn, setTitleEn] = useState('');
  const [titleTr, setTitleTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionTr, setDescriptionTr] = useState('');
  const [category, setCategory] = useState('Full-Stack');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [technologies, setTechnologies] = useState('React.js, Node.js, Express');
  const [features, setFeatures] = useState('Responsive UI, REST API');
  const [isFeatured, setIsFeatured] = useState(false);
  
  const [featuredImageFile, setFeaturedImageFile] = useState(null);
  const [additionalImageFiles, setAdditionalImageFiles] = useState([]);

  useEffect(() => {
    fetchAdminProjects();
  }, []);

  const fetchAdminProjects = () => {
    API.get('/projects/admin').then((res) => setProjects(res.data)).catch(() => {});
  };

  const handleOpenModal = (proj = null) => {
    if (proj) {
      setEditingId(proj.id);
      setTitleEn(proj.titleEn);
      setTitleTr(proj.titleTr);
      setDescriptionEn(proj.descriptionEn);
      setDescriptionTr(proj.descriptionTr);
      setCategory(proj.category);
      setLiveUrl(proj.liveUrl || '');
      setGithubUrl(proj.githubUrl || '');

      let techStr = '';
      try { techStr = JSON.parse(proj.technologies).join(', '); } catch (e) { techStr = proj.technologies || ''; }
      setTechnologies(techStr);

      let featStr = '';
      try { featStr = JSON.parse(proj.features).join(', '); } catch (e) { featStr = proj.features || ''; }
      setFeatures(featStr);

      setIsFeatured(proj.isFeatured);
    } else {
      setEditingId(null);
      setTitleEn('');
      setTitleTr('');
      setDescriptionEn('');
      setDescriptionTr('');
      setCategory('Full-Stack');
      setLiveUrl('');
      setGithubUrl('');
      setTechnologies('React.js, Node.js');
      setFeatures('Responsive UI');
      setIsFeatured(false);
    }
    setFeaturedImageFile(null);
    setAdditionalImageFiles([]);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('titleEn', titleEn);
    formData.append('titleTr', titleTr);
    formData.append('descriptionEn', descriptionEn);
    formData.append('descriptionTr', descriptionTr);
    formData.append('category', category);
    formData.append('liveUrl', liveUrl);
    formData.append('githubUrl', githubUrl);
    formData.append('technologies', technologies);
    formData.append('features', features);
    formData.append('isFeatured', isFeatured);

    if (featuredImageFile) formData.append('featuredImage', featuredImageFile);
    for (let i = 0; i < additionalImageFiles.length; i++) {
      formData.append('additionalImages', additionalImageFiles[i]);
    }

    try {
      if (editingId) {
        await API.put(`/projects/admin/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await API.post('/projects/admin', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setIsModalOpen(false);
      fetchAdminProjects();
    } catch (e) {
      alert('Error saving project.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await API.delete(`/projects/admin/${id}`);
      fetchAdminProjects();
    } catch (e) {
      alert('Error deleting project.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Projects Manager</h1>
          <p className="text-xs text-textSecondary">Add, edit, upload project media directly from device</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 flex items-center space-x-1 shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Projects Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5">Image</th>
                <th className="p-3.5">Title</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Featured</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-bg/50">
                  <td className="p-3.5">
                    <img src={p.featuredImage} alt="proj" className="w-12 h-10 object-cover rounded-lg border border-border" />
                  </td>
                  <td className="p-3.5 font-bold">{p.titleEn}</td>
                  <td className="p-3.5">{p.category}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.isFeatured ? 'bg-amber-500/10 text-amber-500' : 'text-textSecondary'}`}>
                      {p.isFeatured ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button onClick={() => handleOpenModal(p)} className="p-1.5 rounded-lg bg-surface border border-border text-text hover:text-primary">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg bg-surface border border-border text-red-500 hover:bg-red-500/10">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-2xl w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-text text-sm">{editingId ? 'Edit Project' : 'Add New Project'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-textSecondary hover:text-text"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Title (English)</label>
                  <input type="text" required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Title (Turkish)</label>
                  <input type="text" required value={titleTr} onChange={(e) => setTitleTr(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Description (English)</label>
                  <textarea rows={2} required value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Description (Turkish)</label>
                  <textarea rows={2} required value={descriptionTr} onChange={(e) => setDescriptionTr(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text">
                    <option value="Web">Web</option>
                    <option value="Full-Stack">Full-Stack</option>
                    <option value="Video">Video</option>
                    <option value="Presentation">Presentation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Featured Main Image Upload</label>
                  <input type="file" accept="image/*" onChange={(e) => setFeaturedImageFile(e.target.files[0])} className="w-full bg-bg border border-border rounded-xl p-2 text-text" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Live URL</label>
                  <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">GitHub URL</label>
                  <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Technologies (Comma separated)</label>
                <input type="text" value={technologies} onChange={(e) => setTechnologies(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div>
                <label className="block font-semibold mb-1">Features (Comma separated)</label>
                <input type="text" value={features} onChange={(e) => setFeatures(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div className="flex items-center space-x-2">
                <input type="checkbox" id="isFeatured" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                <label htmlFor="isFeatured" className="font-semibold">Show on Homepage Featured Section</label>
              </div>

              <button type="submit" className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-90">
                Save Project
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
