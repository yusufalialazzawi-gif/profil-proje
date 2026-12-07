import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Send, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext } from '../contexts/AuthContext';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function ServiceRequestPage() {
  const [searchParams] = useSearchParams();
  const initialServiceId = searchParams.get('serviceId') || '';
  const navigate = useNavigate();

  const { user } = useContext(AuthContext);
  const { language } = useContext(LanguageContext);

  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [clientName, setClientName] = useState(user ? user.name : '');
  const [clientEmail, setClientEmail] = useState(user ? user.email : '');
  const [projectDetails, setProjectDetails] = useState('');
  const [budget, setBudget] = useState('');
  const [desiredDeadline, setDesiredDeadline] = useState('');
  const [attachment, setAttachment] = useState(null);

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: '/service-request' }).catch(() => {});
    API.get('/services/public').then((res) => setServices(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !projectDetails) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('clientName', clientName);
      formData.append('clientEmail', clientEmail);
      formData.append('serviceId', serviceId);
      formData.append('projectDetails', projectDetails);
      if (budget) formData.append('budget', budget);
      if (desiredDeadline) formData.append('desiredDeadline', desiredDeadline);
      if (attachment) formData.append('attachment', attachment);

      await API.post('/service-requests', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSubmitted(true);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error submitting service request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="text-center space-y-2 mb-8">
          <span className="text-xs font-bold text-primary uppercase tracking-wider">
            {language === 'tr' ? 'Yeni Proje Başlat' : 'Start a Project'}
          </span>
          <h1 className="text-3xl font-extrabold text-text">
            {language === 'tr' ? 'Hizmet Talebi Formu' : 'Service Request Form'}
          </h1>
          <p className="text-xs text-textSecondary">
            {language === 'tr'
              ? 'Projenizin detaylarını paylaşın. En kısa sürede inceleyip durum güncellemelerini ileteceğim.'
              : 'Share your requirements below. I will review your project and get back to you promptly.'}
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-10 space-y-4">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-text">Service Request Submitted!</h3>
            <p className="text-xs text-textSecondary max-w-md mx-auto leading-relaxed">
              Thank you {clientName}! Your request has been received. A confirmation has been sent to <strong>{clientEmail}</strong>.
            </p>
            {user ? (
              <button
                onClick={() => navigate('/client/requests')}
                className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md"
              >
                Track Request in Client Dashboard
              </button>
            ) : (
              <button
                onClick={() => navigate('/')}
                className="px-6 py-2.5 rounded-xl bg-surface border border-border text-text text-xs font-bold"
              >
                Back to Home
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1">Service Type</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:border-primary"
              >
                <option value="">-- Select Service --</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s, 'titleEn', 'titleTr')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1">Project Details & Requirements *</label>
              <textarea
                rows={4}
                required
                placeholder="Describe what you need built or edited in detail..."
                value={projectDetails}
                onChange={(e) => setProjectDetails(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">Estimated Budget (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. $500 - $1000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1">Desired Deadline (Optional)</label>
                <input
                  type="date"
                  value={desiredDeadline}
                  onChange={(e) => setDesiredDeadline(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:border-primary"
                />
              </div>
            </div>

            {/* Direct Device File Upload */}
            <div>
              <label className="block font-semibold text-textSecondary mb-1">File Attachment (Optional)</label>
              <div className="flex items-center space-x-3">
                <label className="flex-1 bg-bg border border-dashed border-border hover:border-primary rounded-xl p-3 flex items-center justify-center space-x-2 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-primary" />
                  <span className="text-textSecondary">
                    {attachment ? attachment.name : 'Upload specification, design, or video files...'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setAttachment(e.target.files[0])}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Submitting Request...' : 'Submit Request'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
