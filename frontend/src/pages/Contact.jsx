import React, { useState, useEffect, useContext } from 'react';
import { Send, Mail, MessageCircle, Github, Linkedin, Instagram, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Contact() {
  const { language } = useContext(LanguageContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: '/contact' }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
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
      await API.post('/meta/contact', { name, email, phone, message });
      setSubmitted(true);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {
      setErrorMsg(
        pickLang(
          language,
          'تعذّر إرسال الرسالة، يرجى المحاولة مرة أخرى.',
          'Failed to send message. Please try again.',
          'Mesaj gönderilemedi, lütfen tekrar deneyin.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const socialChannels = [
    { name: 'WhatsApp', href: 'https://wa.me/1234567890', icon: MessageCircle, color: 'text-emerald-500' },
    { name: 'Telegram', href: 'https://t.me/sayif_dev', icon: Send, color: 'text-sky-500' },
    { name: 'GitHub', href: 'https://github.com/sayif', icon: Github, color: 'text-indigo-500' },
    { name: 'LinkedIn', href: 'https://linkedin.com/in/sayif', icon: Linkedin, color: 'text-blue-500' },
    { name: 'Instagram', href: 'https://instagram.com/sayif_dev', icon: Instagram, color: 'text-pink-500' },
    { name: 'Email', href: 'mailto:sayif@dev.com', icon: Mail, color: 'text-amber-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-7 space-y-2 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(language, 'تواصل معي', 'Get in Touch', 'İletişime Geçin')}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary leading-relaxed">
          {pickLang(
            language,
            'لديك مشروع جديد أو استفسار تقني؟ أرسل رسالة مباشرة أو تواصل عبر قنواتي الرسمية.',
            'Have a project proposal or technical question? Send a direct message or reach out via social channels.',
            'Yeni bir proje fikriniz veya sorunuz mu var? Doğrudan mesaj gönderin veya sosyal kanallardan ulaşın.'
          )}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Quick Social Channels */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-bold text-text text-base">
            {pickLang(language, 'قنوات التواصل المباشر', 'Direct Channels', 'Doğrudan İletişim Kanalları')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {socialChannels.map((s) => {
              const IconComp = s.icon;
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-2xl bg-surface border border-border flex items-center gap-3.5 hover:border-primary transition-all duration-200 shadow-sm"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center ${s.color}`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-text text-xs sm:text-sm">{s.name}</h3>
                    <span className="text-[11px] text-textSecondary">
                      {pickLang(
                        language,
                        `تواصل عبر ${s.name}`,
                        `Connect on ${s.name}`,
                        `${s.name} üzerinden ulaşın`
                      )}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-lg">
          <h2 className="font-bold text-text text-base sm:text-lg mb-6">
            {pickLang(language, 'إرسال رسالة مباشرة', 'Send a Direct Message', 'Doğrudan Mesaj Gönder')}
          </h2>

          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto" />
              <h3 className="font-bold text-text text-lg">
                {pickLang(language, 'تم إرسال رسالتك بنجاح!', 'Message Sent!', 'Mesajınız Gönderildi!')}
              </h3>
              <p className="text-xs sm:text-sm text-textSecondary max-w-md mx-auto">
                {pickLang(
                  language,
                  `شكراً لك ${name}، تم استلام رسالتك وسأرد عليك في أقرب وقت ممكن.`,
                  `Thank you ${name}! Your message has been received and I will reply shortly.`,
                  `Teşekkürler ${name}! Mesajınız alındı, en kısa sürede dönüş yapacağım.`
                )}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 text-rose-500 font-medium">
                  {errorMsg}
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
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'رقم الهاتف (اختياري)', 'Phone Number (Optional)', 'Telefon Numarası (İsteğe Bağlı)')}
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1.5">
                  {pickLang(language, 'نص الرسالة *', 'Your Message *', 'Mesajınız *')}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[46px] py-3 rounded-xl bg-primary text-white font-bold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-md shadow-primary/20"
              >
                <Send className="w-4 h-4" />
                <span>
                  {loading
                    ? pickLang(language, 'جاري الإرسال...', 'Sending...', 'Gönderiliyor...')
                    : pickLang(language, 'إرسال الرسالة', 'Send Message', 'Mesajı Gönder')}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
