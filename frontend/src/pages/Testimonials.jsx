import React, { useEffect, useState, useContext } from 'react';
import { Star, Send, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext } from '../contexts/AuthContext';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Testimonials() {
  const { user } = useContext(AuthContext);
  const { language, t } = useContext(LanguageContext);

  const [testimonials, setTestimonials] = useState([]);
  const [rating, setRating] = useState(5);
  const [clientName, setClientName] = useState(user ? user.name : '');
  const [clientTitle, setClientTitle] = useState('');
  const [reviewEn, setReviewEn] = useState('');
  const [serviceName, setServiceName] = useState('');
  
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.post('/analytics/track', { path: '/testimonials' }).catch(() => {});
    API.get('/testimonials/public').then((res) => setTestimonials(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientName || !reviewEn) return;

    setLoading(true);
    try {
      await API.post('/testimonials', {
        clientName,
        clientTitle,
        rating,
        reviewEn,
        reviewTr: reviewEn,
        serviceName,
      });

      setSubmitted(true);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      alert('Error submitting review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Müşteri Memnuniyeti' : 'Client Feedback'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Referanslar & Yorumlar' : 'Testimonials & Reviews'}
        </h1>
      </div>

      {/* Grid of approved testimonials */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map((tItem) => (
          <div key={tItem.id} className="p-6 rounded-2xl bg-card border border-border space-y-4 shadow-sm">
            <div className="flex items-center space-x-1 text-amber-400">
              {Array.from({ length: tItem.rating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-xs sm:text-sm text-textSecondary italic leading-relaxed">
              "{t(tItem, 'reviewEn', 'reviewTr')}"
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                {tItem.clientName.charAt(0)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-text">{tItem.clientName}</h4>
                <span className="text-[10px] text-textSecondary">{tItem.serviceName || tItem.clientTitle}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Submission Form */}
      <div className="max-w-xl mx-auto bg-surface border border-border rounded-2xl p-6 shadow-lg space-y-4">
        <h3 className="text-lg font-bold text-text text-center">Submit a Testimonial</h3>

        {submitted ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="font-bold text-text text-sm">Thank You!</h4>
            <p className="text-xs text-textSecondary">Your review has been submitted and will appear publicly after admin approval.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1">Job Title / Company</label>
                <input
                  type="text"
                  value={clientTitle}
                  onChange={(e) => setClientTitle(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1">Service</label>
                <input
                  type="text"
                  placeholder="e.g. Full-Stack Development"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1">Star Rating (1 - 5)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                  <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                  <option value={3}>⭐⭐⭐ (3 Stars)</option>
                  <option value={2}>⭐⭐ (2 Stars)</option>
                  <option value={1}>⭐ (1 Star)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1">Your Review *</label>
              <textarea
                rows={3}
                required
                placeholder="Share your experience working with Sayif..."
                value={reviewEn}
                onChange={(e) => setReviewEn(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-90 transition-opacity"
            >
              {loading ? 'Submitting...' : 'Submit Testimonial'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
