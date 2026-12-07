import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Mail, Shield, CheckCircle } from 'lucide-react';
import API from '../../services/api';

export default function Settings() {
  const [seo, setSeo] = useState({
    siteTitleEn: '',
    siteTitleTr: '',
    metaDescriptionEn: '',
    metaDescriptionTr: '',
  });

  const [smtp, setSmtp] = useState({
    host: 'smtp.gmail.com',
    port: 587,
    username: '',
    password: '',
    senderName: 'Sayif Portfolio',
    senderEmail: '',
    enabled: true,
  });

  const [flags, setFlags] = useState({
    chatEnabled: true,
    maintenanceMode: false,
    defaultLanguage: 'en',
    maintenanceMessageEn: '',
    maintenanceMessageTr: '',
  });

  const [testEmailAddr, setTestEmailAddr] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/content/settings').then((res) => {
      const data = res.data;
      if (data.seo_settings) setSeo(data.seo_settings);
      if (data.smtp_config) setSmtp(data.smtp_config);
      if (data.system_flags) setFlags(data.system_flags);
    }).catch(() => {});
  }, []);

  const handleSaveSeo = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/seo_settings', { value: seo });
      setMsg('SEO Meta settings updated!');
    } catch (e) {
      alert('Error updating SEO settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSmtp = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/smtp_config', { value: smtp });
      setMsg('SMTP configuration updated!');
    } catch (e) {
      alert('Error updating SMTP config.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFlags = async () => {
    setLoading(true);
    try {
      await API.put('/content/settings/system_flags', { value: flags });
      setMsg('System flags & maintenance mode saved!');
    } catch (e) {
      alert('Error updating system flags.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestEmail = async () => {
    if (!testEmailAddr) return;
    try {
      const res = await API.post('/content/smtp/test', { targetEmail: testEmailAddr });
      alert(res.data.message);
    } catch (e) {
      alert(e.response?.data?.message || 'Error testing SMTP dispatch.');
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-text">System & Site Settings</h1>
        <p className="text-xs text-textSecondary">Configure SEO defaults, SMTP email dispatch, chat toggle, and maintenance mode</p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Maintenance Mode & Chat Flags */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm text-xs">
        <h3 className="font-bold text-text text-base flex items-center gap-2">
          <Shield className="w-5 h-5 text-amber-500" /> Maintenance Mode & Real-time Chat
        </h3>

        <div className="flex flex-col sm:flex-row gap-6 border-b border-border pb-4">
          <label className="flex items-center space-x-2 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={flags.maintenanceMode}
              onChange={(e) => setFlags({ ...flags, maintenanceMode: e.target.checked })}
            />
            <span className="text-red-500">Enable Maintenance Mode</span>
          </label>

          <label className="flex items-center space-x-2 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={flags.chatEnabled}
              onChange={(e) => setFlags({ ...flags, chatEnabled: e.target.checked })}
            />
            <span className="text-primary">Enable Online Chat Widget</span>
          </label>
        </div>

        {flags.maintenanceMode && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block font-semibold mb-1">Maintenance Message (English)</label>
              <textarea
                rows={2}
                value={flags.maintenanceMessageEn}
                onChange={(e) => setFlags({ ...flags, maintenanceMessageEn: e.target.value })}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Maintenance Message (Turkish)</label>
              <textarea
                rows={2}
                value={flags.maintenanceMessageTr}
                onChange={(e) => setFlags({ ...flags, maintenanceMessageTr: e.target.value })}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>
          </div>
        )}

        <button onClick={handleSaveFlags} disabled={loading} className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center space-x-2">
          <Save className="w-4 h-4" />
          <span>Save System Flags</span>
        </button>
      </div>

      {/* SMTP Mail Configuration */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm text-xs">
        <h3 className="font-bold text-text text-base flex items-center gap-2">
          <Mail className="w-5 h-5 text-primary" /> SMTP Email Settings & Test Email
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">SMTP Host</label>
            <input type="text" value={smtp.host} onChange={(e) => setSmtp({ ...smtp, host: e.target.value })} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
          </div>
          <div>
            <label className="block font-semibold mb-1">SMTP Port</label>
            <input type="number" value={smtp.port} onChange={(e) => setSmtp({ ...smtp, port: Number(e.target.value) })} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
          </div>
          <div>
            <label className="block font-semibold mb-1">SMTP Username / Email</label>
            <input type="text" value={smtp.username} onChange={(e) => setSmtp({ ...smtp, username: e.target.value })} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
          </div>
          <div>
            <label className="block font-semibold mb-1">SMTP App Password</label>
            <input type="password" value={smtp.password} onChange={(e) => setSmtp({ ...smtp, password: e.target.value })} className="w-full bg-bg border border-border rounded-xl p-2.5 text-text" />
          </div>
        </div>

        <div className="pt-2 flex items-center space-x-3">
          <button onClick={handleSaveSmtp} disabled={loading} className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save SMTP Settings</span>
          </button>
        </div>

        {/* Test Email Section */}
        <div className="pt-4 border-t border-border flex items-center space-x-3">
          <input
            type="email"
            placeholder="Send test email to address..."
            value={testEmailAddr}
            onChange={(e) => setTestEmailAddr(e.target.value)}
            className="flex-1 bg-bg border border-border rounded-xl p-2.5 text-text"
          />
          <button onClick={handleTestEmail} className="px-4 py-2.5 rounded-xl bg-surface border border-border font-bold text-text hover:bg-bg">
            Send Test Email
          </button>
        </div>
      </div>

    </div>
  );
}
