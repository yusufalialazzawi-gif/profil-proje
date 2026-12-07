import React, { useEffect, useState, useContext } from 'react';
import { Star, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext } from '../contexts/AuthContext';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Testimonials() {
  const { user } = useContext(AuthContext);
  const { language, t } = useContext(LanguageContext);

  const [testimonials, setTestimonials] = useState([]);
  const [rating, setRating] = useState(5);
  const [clientName, setClientName] = useState(user ? user.name : '');
  const [clientTitle, setClientTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [serviceName, setServiceName] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.post('/analytics/track', { path: '/testimonials' }).catch(() => {});
    API.get('/testimonials/public').then((res) => setTestimonials(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientName || !reviewText) return;

    setLoading(true);
    try {
      await API.post('/testimonials', {
        clientName,
        clientTitle,
        rating,
        reviewEn: reviewText,
        reviewTr: reviewText,
        serviceName,
      });

      setSubmitted(true);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {
      alert(
        pickLang(
          language,
          'حدث خطأ أثناء إرسال التقييم.',
          'Error submitting review.',
          'Yorum gönderilirken hata oluştu.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <header className="border-b border-border pb-7 space-y-2 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(language, 'آراء وتقييمات العملاء', 'Client Testimonials', 'Müşteri Yorumları')}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary">
          {pickLang(
            language,
            'تجارب العملاء الحقيقية في مشاريع تطوير المواقع والمونتاج الاحترافي.',
            'Feedback from clients across full-stack web projects and video productions.',
            'Web geliştirme ve müziksiz video kurgu projelerinde danışan deneyimleri.'
          )}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.map((tItem) => (
          <div
            key={tItem.id}
            className="p-6 rounded-2xl bg-surface border border-border space-y-4 shadow-sm"
          >
            <div className="flex items-center gap-1 text-amber-400">
              {Array.from({ length: tItem.rating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-textSecondary leading-relaxed">
              “{t(tItem, 'reviewEn', 'reviewTr', '', 'reviewAr')}”
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-border/60">
              <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center font-bold text-primary">
                {tItem.clientName.charAt(0)}
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-text">{tItem.clientName}</h3>
                <span className="text-[11px] text-textSecondary">
                  {tItem.serviceName || tItem.clientTitle}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Submission Form */}
      <div className="max-w-xl mx-auto bg-surface border border-border rounded-2xl p-6 sm:p-7 shadow-lg space-y-5">
        <h2 className="text-lg font-bold text-text text-center">
          {pickLang(language, 'أضف تقييمك وتجربتك', 'Share Your Feedback', 'Yorumunuzu Paylaşın')}
        </h2>

        {submitted ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="font-bold text-text text-sm">
              {pickLang(language, 'شكراً لك!', 'Thank You!', 'Teşekkürler!')}
            </h4>
            <p className="text-xs text-textSecondary">
              {pickLang(
                language,
                'تم إرسال تقييمك وسيظهر في الصفحة بعد مراجعة الإدارة.',
                'Your review has been submitted and will appear after moderation.',
                'Yorumunuz gönderildi, onaylandıktan sonra yayınlanacaktır.'
              )}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'الاسم *', 'Your Name *', 'Adınız *')}
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'المسمى الوظيفي / الشركة', 'Role / Company', 'Unvan / Şirket')}
                </label>
                <input
                  type="text"
                  value={clientTitle}
                  onChange={(e) => setClientTitle(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'نوع الخدمة', 'Service', 'Hizmet')}
                </label>
                <input
                  type="text"
                  placeholder={pickLang(language, 'مثال: تطوير موقع', 'e.g. Full-Stack Web', 'Örn: Web Geliştirme')}
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'التقييم (من 5)', 'Rating (1 - 5)', 'Puan (1 - 5)')}
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1.5">
                {pickLang(language, 'رأيك وتجربتك *', 'Your Review *', 'Yorumunuz *')}
              </label>
              <textarea
                rows={3}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] py-3 rounded-xl bg-primary text-white font-bold hover:opacity-95 transition-opacity"
            >
              {loading
                ? pickLang(language, 'جاري الإرسال...', 'Submitting...', 'Gönderiliyor...')
                : pickLang(language, 'إرسال التقييم', 'Submit Review', 'Yorumu Gönder')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
