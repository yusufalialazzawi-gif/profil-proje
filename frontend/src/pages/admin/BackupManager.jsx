import React, { useEffect, useState } from 'react';
import { HardDrive, Download, Trash2, Plus, CheckCircle } from 'lucide-react';
import API from '../../services/api';

export default function BackupManager() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchBackups();
  }, []);

  const fetchBackups = () => {
    API.get('/backups').then((res) => setBackups(res.data)).catch(() => {});
  };

  const handleCreateBackup = async () => {
    setLoading(true);
    setMsg('');
    try {
      await API.post('/backups/create');
      setMsg('New full backup ZIP created successfully!');
      fetchBackups();
    } catch (e) {
      alert('Error creating backup.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm('Delete backup file?')) return;
    try {
      await API.delete(`/backups/${filename}`);
      fetchBackups();
    } catch (e) {
      alert('Error deleting backup.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Database & File Backup Manager</h1>
          <p className="text-xs text-textSecondary">Create full ZIP backups containing the SQLite database and all uploaded media files</p>
        </div>

        <button
          onClick={handleCreateBackup}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity flex items-center space-x-2 shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>{loading ? 'Creating Backup...' : 'Create Full ZIP Backup'}</span>
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5">Backup Filename</th>
                <th className="p-3.5">Size</th>
                <th className="p-3.5">Created At</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {backups.map((b) => (
                <tr key={b.filename} className="hover:bg-bg/50">
                  <td className="p-3.5 font-bold">{b.filename}</td>
                  <td className="p-3.5">{(b.size / (1024 * 1024)).toFixed(2)} MB</td>
                  <td className="p-3.5 text-textSecondary">{new Date(b.createdAt).toLocaleString()}</td>
                  <td className="p-3.5 text-right space-x-2">
                    <a
                      href={`/api/backups/download/${b.filename}`}
                      download
                      className="inline-flex p-1.5 rounded-lg bg-surface border border-border text-primary hover:bg-primary hover:text-white"
                      title="Download Backup"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleDelete(b.filename)}
                      className="p-1.5 rounded-lg bg-surface border border-border text-red-500 hover:bg-red-500/10"
                      title="Delete Backup"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
