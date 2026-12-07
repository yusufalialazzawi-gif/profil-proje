import React, { useState, useEffect, useContext } from 'react';
import { Send, Mail, Phone, MessageCircle, Github, Linkedin, Instagram, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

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
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      await API.post('/meta/contact', { name, email, phone, message });
      setSubmitted(true);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      setErrorMsg('Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  const socialChannels = [
    { name: 'WhatsApp', href: 'https://wa.me/1234567890', icon: MessageCircle, color: 'text-emerald-500' },
    { name: 'Telegram', href: 'https://t.me/sayif_dev', icon: Send, color: 'text-sky-500' },
    { name: 'GitHub', href: 'https://github.com/sayif', icon: Github, color: 'text-purple-500' },
    { name: 'LinkedIn', href: 'https://linkedin.com/in/sayif', icon: Linkedin, color: 'text-blue-500' },
    { name: 'Instagram', href: 'https://instagram.com/sayif_dev', icon: Instagram, color: 'text-pink-500' },
    { name: 'Email', href: 'mailto:sayif@dev.com', icon: Mail, color: 'text-amber-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'İletişime Geçin' : 'Get in Touch'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'İletişim & Mesaj Gönder' : 'Contact Sayif'}
        </h1>
        <p className="text-xs text-textSecondary">
          {language === 'tr'
            ? 'Sorularınız, proje fikirleriniz veya danışmanlık talepleriniz için bana doğrudan ulaşabilirsiniz.'
            : 'Have a question or project proposal? Send a message below or connect via social channels.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Quick Social Channels */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-bold text-text text-base">Quick Contact Links</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {socialChannels.map((s) => {
              const IconComp = s.icon;
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-2xl bg-card border border-border flex items-center space-x-3 hover:border-primary transition-all duration-200 shadow-sm"
                >
                  <div className={`w-10 h-10 rounded-xl bg-bg border border-border flex items-center justify-center ${s.color}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-text text-xs">{s.name}</h4>
                    <span className="text-[10px] text-textSecondary">Connect on {s.name}</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-xl">
          <h3 className="font-bold text-text text-base mb-6">Send a Direct Message</h3>

          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto" />
              <h4 className="font-bold text-text text-lg">Message Sent!</h4>
              <p className="text-xs text-textSecondary">Thank you {name}! Your message has been dispatched. Sayif will get back to you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/10 text-red-500 font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-textSecondary mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-3 text-text"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-textSecondary mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-bg border border-border rounded-xl p-3 text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1">Phone Number (Optional)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text"
                />
              </div>

              <div>
                <label className="block font-semibold text-textSecondary mb-1">Your Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-bg border border-border rounded-xl p-3 text-text"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-xs hover:opacity-90 transition-opacity flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Sending Message...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
