import React, { useState, useEffect, useContext } from 'react';
import { X, Calendar, Clock, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AuthContext } from '../contexts/AuthContext';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function AppointmentModal({ isOpen, onClose }) {
  const { user } = useContext(AuthContext);
  const { language } = useContext(LanguageContext);

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [type, setType] = useState('Consultation');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [clientName, setClientName] = useState(user ? user.name : '');
  const [clientEmail, setClientEmail] = useState(user ? user.email : '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (date && isOpen) {
      API.get(`/appointments/slots?date=${date}`)
        .then((res) => setSlots(res.data.slots || []))
        .catch(() => setSlots([]));
    }
  }, [date, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTime) {
      setErrorMsg(
        pickLang(
          language,
          'يرجى اختيار وقت متاح للموعد.',
          'Please select an available time slot.',
          'Lütfen uygun bir saat seçin.'
        )
      );
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      await API.post('/appointments/book', {
        clientName,
        clientEmail,
        type,
        date,
        time: selectedTime,
        durationMinutes,
        notes,
      });

      setSuccess(true);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          pickLang(language, 'تعذّر حجز الموعد.', 'Error booking appointment.', 'Randevu oluşturulamadı.')
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-lg w-full bg-surface rounded-2xl border border-border shadow-2xl overflow-hidden p-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-text text-base">
              {pickLang(language, 'حجز موعد استشارة', 'Book an Appointment', 'Randevu Oluştur')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-textSecondary hover:text-text hover:bg-card"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-8 space-y-4">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="text-lg font-bold text-text">
              {pickLang(language, 'تم إرسال طلب الموعد!', 'Appointment Requested!', 'Randevu Talebi Alındı!')}
            </h4>
            <p className="text-xs text-textSecondary max-w-xs mx-auto leading-relaxed">
              {pickLang(
                language,
                `تم استلام طلبك ليوم ${date} الساعة ${selectedTime}. سيتم التأكيد عبر البريد الإلكتروني قريباً.`,
                `Your appointment for ${date} at ${selectedTime} has been submitted.`,
                `${date} saat ${selectedTime} için randevu talebiniz alındı.`
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
            >
              {pickLang(language, 'تم', 'Done', 'Tamam')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 font-medium">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-textSecondary font-semibold mb-1">
                  {pickLang(language, 'الاسم الكامل', 'Your Name', 'Adınız Soyadınız')}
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
                <label className="block text-textSecondary font-semibold mb-1">
                  {pickLang(language, 'البريد الإلكتروني', 'Email', 'E-posta')}
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-textSecondary font-semibold mb-1">
                  {pickLang(language, 'موضوع الاجتماع', 'Topic / Type', 'Görüşme Konusu')}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                >
                  <option value="Consultation">
                    {pickLang(language, 'استشارة عامة', 'General Consultation', 'Genel Danışmanlık')}
                  </option>
                  <option value="Web Development">
                    {pickLang(language, 'تطوير موقع / تطبيق', 'Web Development', 'Web Geliştirme')}
                  </option>
                  <option value="Video Editing">
                    {pickLang(language, 'مونتاج وموشن جرافيك', 'Video & Motion Graphics', 'Video & Hareketli Grafik')}
                  </option>
                  <option value="Presentation">
                    {pickLang(language, 'تصميم عرض تقديمي', 'Presentation Design', 'Sunum Tasarımı')}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-textSecondary font-semibold mb-1">
                  {pickLang(language, 'المدة', 'Duration', 'Süre')}
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
                >
                  <option value={30}>{pickLang(language, '30 دقيقة', '30 Minutes', '30 Dakika')}</option>
                  <option value={60}>{pickLang(language, '60 دقيقة', '60 Minutes', '60 Dakika')}</option>
                  <option value={90}>{pickLang(language, '90 دقيقة', '90 Minutes', '90 Dakika')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-textSecondary font-semibold mb-1">
                {pickLang(language, 'اختر التاريخ', 'Select Date', 'Tarih Seçin')}
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-textSecondary font-semibold mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {pickLang(language, 'الأوقات المتاحة', 'Available Time Slots', 'Uygun Saatler')}
              </label>
              {slots.length === 0 ? (
                <p className="text-xs text-textSecondary py-2">
                  {pickLang(
                    language,
                    'لا توجد أوقات متاحة في هذا اليوم، اختر يوم عمل آخر.',
                    'No slots available on this date. Try a weekday.',
                    'Bu tarihte uygun saat yok, lütfen başka bir gün seçin.'
                  )}
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1">
                  {slots.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={s.isBooked}
                      onClick={() => setSelectedTime(s.time)}
                      className={`py-2 rounded-lg border font-semibold text-[11px] tabular-nums transition-all ${
                        s.isBooked
                          ? 'opacity-40 line-through bg-bg border-border text-textSecondary cursor-not-allowed'
                          : selectedTime === s.time
                            ? 'bg-primary text-white border-primary shadow'
                            : 'bg-surface border-border text-text hover:border-primary'
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-textSecondary font-semibold mb-1">
                {pickLang(language, 'ملاحظات إضافية', 'Additional Notes', 'Ek Notlar')}
              </label>
              <textarea
                rows={2}
                placeholder={pickLang(
                  language,
                  'اكتب باختصار ما تود مناقشته...',
                  'Briefly describe what you would like to discuss...',
                  'Görüşmek istediğiniz konuyu kısaca yazın...'
                )}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-bg border border-border rounded-xl p-2.5 text-text focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:opacity-95 transition-opacity"
            >
              {loading
                ? pickLang(language, 'جاري الإرسال...', 'Submitting...', 'Gönderiliyor...')
                : pickLang(language, 'تأكيد الموعد', 'Confirm Appointment', 'Randevuyu Onayla')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
