import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Send, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext } from '../contexts/AuthContext';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function ServiceRequestPage() {
  const [searchParams] = useSearchParams();
  const initialServiceId = searchParams.get('serviceId') || '';
  const navigate = useNavigate();

  const { user } = useContext(AuthContext);
  const { language, t } = useContext(LanguageContext);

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
      setErrorMsg(
        pickLang(
          language,
          'يرجى تعبئة جميع الحقول المطلوبة.',
          'Please fill in all required fields.',
          'Lütfen tüm zorunlu alanları doldurun.'
        )
      );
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
      setErrorMsg(
        err.response?.data?.message ||
          pickLang(
            language,
            'تعذّر إرسال الطلب، حاول مرة أخرى.',
            'Error submitting service request.',
            'Hizmet talebi gönderilemedi.'
          )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="space-y-2 mb-8 border-b border-border pb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            {pickLang(language, 'نموذج طلب خدمة جديدة', 'Service Request Form', 'Hizmet Talebi Formu')}
          </h1>
          <p className="text-xs sm:text-sm text-textSecondary leading-relaxed">
            {pickLang(
              language,
              'شارك تفاصيل مشروعك وسأقوم بمراجعته والتواصل معك بخطة واضحة.',
              'Share your project requirements below and I will review and respond promptly.',
              'Projenizin detaylarını paylaşın; inceleyip en kısa sürede dönüş yapacağım.'
            )}
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-10 space-y-4">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
            <h3 className="text-xl font-bold text-text">
              {pickLang(language, 'تم استلام طلبك بنجاح!', 'Service Request Submitted!', 'Talebiniz Alındı!')}
            </h3>
            <p className="text-xs sm:text-sm text-textSecondary max-w-md mx-auto leading-relaxed">
              {pickLang(
                language,
                `شكراً لك ${clientName}! تم تسجيل طلبك وسيتم التواصل معك عبر ${clientEmail}.`,
                `Thank you ${clientName}! Your request has been received. Confirmation sent to ${clientEmail}.`,
                `Teşekkürler ${clientName}! Talebiniz alındı ve ${clientEmail} adresine kaydedildi.`
              )}
            </p>
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/client/requests')}
                className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md"
              >
                {pickLang(language, 'متابعة الطلب في لوحتي', 'Track in Client Portal', 'Panelden Takip Et')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-2.5 rounded-xl bg-card border border-border text-text text-xs font-bold"
              >
                {pickLang(language, 'العودة للرئيسية', 'Back to Home', 'Ana Sayfaya Dön')}
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'الاسم الكامل *', 'Your Name *', 'Adınız Soyadınız *')}
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'البريد الإلكتروني *', 'Email Address *', 'E-posta Adresi *')}
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1.5">
                {pickLang(language, 'نوع الخدمة', 'Service Type', 'Hizmet Türü')}
              </label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
              >
                <option value="">
                  {pickLang(language, '— اختر الخدمة —', '— Select Service —', '— Hizmet Seçin —')}
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s, 'titleEn', 'titleTr', '', 'titleAr')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1.5">
                {pickLang(
                  language,
                  'تفاصيل ومتطلبات المشروع *',
                  'Project Details & Requirements *',
                  'Proje Detayları ve Gereksinimler *'
                )}
              </label>
              <textarea
                rows={4}
                required
                placeholder={pickLang(
                  language,
                  'اشرح فكرتك أو تفاصيل الفيديو/الموقع المطلوب...',
                  'Describe what you need built or edited in detail...',
                  'İhtiyacınız olan web sitesi veya video kurgusunu detaylıca açıklayın...'
                )}
                value={projectDetails}
                onChange={(e) => setProjectDetails(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'الميزانية التقديرية (اختياري)', 'Estimated Budget (Optional)', 'Tahmini Bütçe (İsteğe Bağlı)')}
                </label>
                <input
                  type="text"
                  placeholder={pickLang(language, 'مثال: 300$ - 800$', 'e.g. $300 - $800', 'Örn: $300 - $800')}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'موعد التسليم المفضل (اختياري)', 'Desired Deadline (Optional)', 'İstenen Teslim Tarihi')}
                </label>
                <input
                  type="date"
                  value={desiredDeadline}
                  onChange={(e) => setDesiredDeadline(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-textSecondary mb-1.5">
                {pickLang(language, 'ملف مرفق (اختياري)', 'File Attachment (Optional)', 'Dosya Eki (İsteğe Bağlı)')}
              </label>
              <label className="w-full bg-bg border border-dashed border-border hover:border-primary rounded-xl p-3.5 flex items-center justify-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-primary shrink-0" />
                <span className="text-textSecondary truncate">
                  {attachment
                    ? attachment.name
                    : pickLang(
                        language,
                        'ارفع ملف المواصفات أو التصميم أو الفيديو...',
                        'Upload specification, design, or video files...',
                        'Şartname, tasarım veya medya dosyası yükleyin...'
                      )}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setAttachment(e.target.files[0])}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-95 transition-opacity shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>
                {loading
                  ? pickLang(language, 'جاري الإرسال...', 'Submitting...', 'Gönderiliyor...')
                  : pickLang(language, 'إرسال الطلب', 'Submit Request', 'Talebi Gönder')}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
