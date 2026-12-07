import React, { useState, useContext } from 'react';
import { User, Lock, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { AuthContext } from '../../contexts/AuthContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import API from '../../services/api';

export default function ProfileSettings() {
  const { user, updateUserProfile } = useContext(AuthContext);
  const { language, switchLanguage } = useContext(LanguageContext);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setProfileMsg('');
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      if (avatar) formData.append('avatar', avatar);

      const res = await API.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateUserProfile(res.data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error updating profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    setLoading(true);
    setPasswordMsg('');
    setErrorMsg('');

    try {
      await API.put('/auth/change-password', { currentPassword, newPassword });
      setPasswordMsg('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error changing password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-text">Account Settings</h1>
        <p className="text-xs text-textSecondary">Manage your profile, language preferences, and security settings</p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Profile Form */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">Personal Information</h3>

        {profileMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{profileMsg}</span>
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-textSecondary mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text"
              />
            </div>
            <div>
              <label className="block font-semibold text-textSecondary mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full bg-bg/50 border border-border rounded-xl p-3 text-textSecondary cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-textSecondary mb-1">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-bg border border-border rounded-xl p-3 text-text"
            />
          </div>

          <div>
            <label className="block font-semibold text-textSecondary mb-1">Profile Photo Upload</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAvatar(e.target.files[0])}
              className="w-full bg-bg border border-border rounded-xl p-2.5 text-text text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity"
          >
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Password Change Form */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="font-bold text-text text-base">Security & Password</h3>

        {passwordMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{passwordMsg}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-textSecondary mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text"
              />
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-surface border border-border text-text font-bold text-xs hover:bg-bg transition-colors"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
