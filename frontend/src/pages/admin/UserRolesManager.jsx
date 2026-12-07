import React, { useState, useEffect } from 'react';
import { Shield, UserPlus, Trash2, Edit } from 'lucide-react';
import API from '../../services/api';

export default function UserRolesManager() {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ADMIN');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    API.get('/users').then((res) => setUsers(res.data)).catch(() => {});
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await API.post('/users', { name, email, password, role });
      setIsModalOpen(false);
      setName('');
      setEmail('');
      setPassword('');
      fetchUsers();
    } catch (e) {
      alert('Error creating user.');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await API.put(`/users/${userId}/role`, { role: newRole });
      fetchUsers();
    } catch (e) {
      alert('Error changing role.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete user account?')) return;
    try {
      await API.delete(`/users/${userId}`);
      fetchUsers();
    } catch (e) {
      alert(e.response?.data?.message || 'Error deleting user.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-text">User Roles & Permissions (Super Admin)</h1>
          <p className="text-xs text-textSecondary">Manage administrator, editor, support, and client roles</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold flex items-center space-x-1 shadow-md"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create Admin User</span>
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-bg border-b border-border text-textSecondary font-semibold">
                <th className="p-3.5">User</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Joined</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-text">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-bg/50">
                  <td className="p-3.5 font-bold">
                    <span className="block">{u.name}</span>
                    <span className="text-[10px] text-textSecondary font-normal">{u.email}</span>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="bg-bg border border-border rounded-lg p-1 text-xs font-bold"
                    >
                      <option value="SUPER_ADMIN">Super Admin</option>
                      <option value="ADMIN">Admin</option>
                      <option value="EDITOR">Editor</option>
                      <option value="SUPPORT">Support</option>
                      <option value="CLIENT">Client</option>
                    </select>
                  </td>
                  <td className="p-3.5 text-textSecondary">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="p-3.5 text-right">
                    <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 rounded-lg bg-surface border border-border text-red-500 hover:bg-red-500/10">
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
          <div className="relative max-w-md w-full bg-surface rounded-2xl border border-border p-6 shadow-2xl space-y-4 text-xs">
            <h3 className="font-bold text-text text-sm">Create New Admin / Editor</h3>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block font-semibold mb-1">Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Password</label>
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text">
                  <option value="ADMIN">Admin (Content, Services, Projects)</option>
                  <option value="EDITOR">Editor (Text, Blog, Videos)</option>
                  <option value="SUPPORT">Support (Chat, Requests, Appointments)</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 rounded-xl bg-surface border border-border text-text font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-primary text-white font-bold">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
