import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Video, X } from 'lucide-react';
import API from '../../services/api';

export default function VideosManager() {
  const [videos, setVideos] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [titleEn, setTitleEn] = useState('');
  const [titleTr, setTitleTr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionTr, setDescriptionTr] = useState('');
  const [classification, setClassification] = useState('short');
  const [externalUrl, setExternalUrl] = useState('');

  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  useEffect(() => {
    fetchAdminVideos();
  }, []);

  const fetchAdminVideos = () => {
    API.get('/videos/admin').then((res) => setVideos(res.data)).catch(() => {});
  };

  const handleOpenModal = (vid = null) => {
    if (vid) {
      setEditingId(vid.id);
      setTitleEn(vid.titleEn);
      setTitleTr(vid.titleTr);
      setDescriptionEn(vid.descriptionEn);
      setDescriptionTr(vid.descriptionTr);
      setClassification(vid.classification);
      setExternalUrl(vid.externalUrl || '');
    } else {
      setEditingId(null);
      setTitleEn('');
      setTitleTr('');
      setDescriptionEn('');
      setDescriptionTr('');
      setClassification('short');
      setExternalUrl('');
    }
    setVideoFile(null);
    setThumbnailFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('titleEn', titleEn);
    formData.append('titleTr', titleTr);
    formData.append('descriptionEn', descriptionEn);
    formData.append('descriptionTr', descriptionTr);
    formData.append('classification', classification);
    if (externalUrl) formData.append('externalUrl', externalUrl);

    if (videoFile) formData.append('videoFile', videoFile);
    if (thumbnailFile) formData.append('thumbnailFile', thumbnailFile);

    try {
      if (editingId) {
        await API.put(`/videos/admin/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await API.post('/videos/admin', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setIsModalOpen(false);
      fetchAdminVideos();
    } catch (e) {
      alert('Error saving video.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete video item?')) return;
    try {
      await API.delete(`/videos/admin/${id}`);
      fetchAdminVideos();
    } catch (e) {
      alert('Error deleting video.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Videos Manager</h1>
          <p className="text-xs text-textSecondary">Manage music-free video edits and uploads</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold hover:opacity-90 flex items-center space-x-1 shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Video</span>
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5">Thumbnail</th>
                <th className="p-3.5">Title</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {videos.map((v) => (
                <tr key={v.id} className="hover:bg-bg/50">
                  <td className="p-3.5">
                    <img src={v.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200'} alt="thumb" className="w-12 h-10 object-cover rounded-lg border border-border" />
                  </td>
                  <td className="p-3.5 font-bold">{v.titleEn}</td>
                  <td className="p-3.5 capitalize">{v.classification}</td>
                  <td className="p-3.5 text-right space-x-2">
                    <button onClick={() => handleOpenModal(v)} className="p-1.5 rounded-lg bg-surface border border-border text-text hover:text-primary">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(v.id)} className="p-1.5 rounded-lg bg-surface border border-border text-red-500 hover:bg-red-500/10">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-xl w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-text text-sm">{editingId ? 'Edit Video' : 'Add Video'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-textSecondary"><X className="w-5 h-5" /></button>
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
                  <label className="block font-semibold mb-1">Classification</label>
                  <select value={classification} onChange={(e) => setClassification(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text">
                    <option value="short">Short Video (Reels / TikTok / Shorts)</option>
                    <option value="long">Long Video (YouTube / Course / Presentation)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Upload Video File Directly</label>
                  <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files[0])} className="w-full bg-bg border border-border rounded-xl p-2 text-text" />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Or External Video URL (Optional)</label>
                <input type="url" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>

              <div>
                <label className="block font-semibold mb-1">Upload Custom Thumbnail Image</label>
                <input type="file" accept="image/*" onChange={(e) => setThumbnailFile(e.target.files[0])} className="w-full bg-bg border border-border rounded-xl p-2 text-text" />
              </div>

              <button type="submit" className="w-full py-3 rounded-xl bg-accent text-white font-bold hover:opacity-90">
                Save Video
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
