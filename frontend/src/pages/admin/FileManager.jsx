import React, { useState, useEffect } from 'react';
import { Upload, Search, Trash2, Edit2, Copy, FileText, Image as ImageIcon, Video as VideoIcon, Check } from 'lucide-react';
import API from '../../services/api';

export default function FileManager() {
  const [files, setFiles] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, [category, search]);

  const fetchFiles = () => {
    let url = `/files?category=${category}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    API.get(url).then((res) => setFiles(res.data)).catch(() => {});
  };

  const handleFileUpload = async (e) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    for (let i = 0; i < uploadedFiles.length; i++) {
      formData.append('files', uploadedFiles[i]);
    }

    try {
      await API.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchFiles();
    } catch (err) {
      alert('Error uploading files.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete file permanently?')) return;
    try {
      await API.delete(`/files/${id}`);
      fetchFiles();
    } catch (e) {
      alert('Error deleting file.');
    }
  };

  const handleCopyLink = (path, id) => {
    const fullUrl = `${window.location.origin}${path}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Central Admin File Manager</h1>
          <p className="text-xs text-textSecondary">Upload, manage, copy links for images, videos, CVs, and certificates</p>
        </div>

        <label className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity flex items-center space-x-2 cursor-pointer shadow-md shadow-primary/20 self-start">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Media Files'}</span>
          <input type="file" multiple className="hidden" onChange={handleFileUpload} />
        </label>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border">
        
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          {['all', 'images', 'videos', 'documents', 'cv'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl capitalize transition-all ${
                category === cat ? 'bg-primary text-white shadow-sm' : 'bg-bg text-textSecondary hover:text-text'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-textSecondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Files Grid */}
      {files.length === 0 ? (
        <div className="p-12 rounded-2xl bg-card border border-border text-center text-xs text-textSecondary">
          No media files found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file) => {
            const isImage = file.mimeType.startsWith('image/');
            const isVideo = file.mimeType.startsWith('video/');

            return (
              <div key={file.id} className="group rounded-2xl bg-card border border-border overflow-hidden p-3 space-y-2 shadow-sm hover:border-primary/50 transition-all">
                
                {/* Preview Box */}
                <div className="h-32 rounded-xl overflow-hidden bg-bg border border-border flex items-center justify-center relative">
                  {isImage ? (
                    <img src={file.path} alt={file.originalName} className="w-full h-full object-cover" />
                  ) : isVideo ? (
                    <div className="flex flex-col items-center justify-center text-accent">
                      <VideoIcon className="w-8 h-8" />
                      <span className="text-[9px] mt-1 uppercase font-bold">Video</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-primary">
                      <FileText className="w-8 h-8" />
                      <span className="text-[9px] mt-1 uppercase font-bold">Document</span>
                    </div>
                  )}
                </div>

                {/* Info & Actions */}
                <div className="space-y-1">
                  <h4 className="font-bold text-text text-xs truncate" title={file.originalName}>
                    {file.originalName}
                  </h4>
                  <span className="text-[9px] text-textSecondary block">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • {new Date(file.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <button
                    onClick={() => handleCopyLink(file.path, file.id)}
                    className="flex items-center space-x-1 text-[10px] font-bold text-primary hover:underline"
                  >
                    {copiedId === file.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === file.id ? 'Copied Link!' : 'Copy Link'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(file.id)}
                    className="p-1 rounded bg-bg text-red-500 hover:bg-red-500/10"
                    title="Delete File"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
