import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, Github, Linkedin, Instagram, Mail } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import { LANGUAGES, pickLang } from '../utils/i18n';

export default function Footer() {
  const { language, switchLanguage } = useContext(LanguageContext);

  const socialLinks = [
    { name: 'WhatsApp', href: 'https://wa.me/1234567890', icon: MessageCircle },
    { name: 'Telegram', href: 'https://t.me/sayif_dev', icon: Send },
    { name: 'GitHub', href: 'https://github.com/sayif', icon: Github },
    { name: 'LinkedIn', href: 'https://linkedin.com/in/sayif', icon: Linkedin },
    { name: 'Instagram', href: 'https://instagram.com/sayif_dev', icon: Instagram },
    { name: 'Email', href: 'mailto:sayif@dev.com', icon: Mail },
  ];

  const brandName = pickLang(language, 'سيف', 'Sayif', 'Sayif');

  return (
    <footer className="bg-surface border-t border-border mt-20 pt-12 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-10">
          {/* Brand & Bio */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/profile-avatar.webp"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/profile.jpg';
                }}
                alt={brandName}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                className="w-10 h-10 rounded-xl object-cover object-top border border-primary/30 shadow-sm"
              />
              <span className="font-extrabold text-xl text-text">{brandName}</span>
            </Link>

            <p className="text-textSecondary text-sm max-w-md leading-relaxed">
              {pickLang(
                language,
                'مطور مواقع وتطبيقات Full-Stack ومصمم موشن جرافيك ومونتاج احترافي بدون موسيقى. أقدّم حلولاً رقمية متقنة تجمع بين السرعة والأناقة البصرية.',
                'Full-Stack Web Developer & Motion Video Editor delivering fast, reliable web applications, crisp 60fps music-free video edits, and structured presentations.',
                'Hızlı ve güvenilir web uygulamaları, 60fps müziksiz profesyonel video kurguları ve etkili sunum tasarımları sunan Full-Stack Geliştirici & Video Editörü.'
              )}
            </p>

            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {socialLinks.map((s) => {
                const IconComponent = s.icon;
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-xl bg-bg border border-border flex items-center justify-center text-textSecondary hover:text-primary hover:border-primary transition-all duration-200"
                    title={s.name}
                  >
                    <IconComponent className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-bold text-text text-sm">
              {pickLang(language, 'روابط سريعة', 'Quick Links', 'Hızlı Bağlantılar')}
            </h4>
            <ul className="grid grid-cols-2 gap-2 text-sm text-textSecondary">
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  {pickLang(language, 'نبذة عني', 'About Me', 'Hakkımda')}
                </Link>
              </li>
              <li>
                <Link to="/videos" className="hover:text-primary transition-colors">
                  {pickLang(language, 'معرض الفيديوهات', 'Video Portfolio', 'Videolar')}
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-primary transition-colors">
                  {pickLang(language, 'المشاريع', 'Projects', 'Projeler')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-primary transition-colors">
                  {pickLang(language, 'الخدمات', 'Services', 'Hizmetler')}
                </Link>
              </li>
              <li>
                <Link to="/skills" className="hover:text-primary transition-colors">
                  {pickLang(language, 'المهارات', 'Skills', 'Yetenekler')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary transition-colors">
                  {pickLang(language, 'تواصل معي', 'Contact', 'İletişim')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Language Selection */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-bold text-text text-sm">
              {pickLang(language, 'الصفحات القانونية واللغة', 'Legal & Language', 'Yasal & Dil')}
            </h4>
            <ul className="space-y-2 text-sm text-textSecondary">
              <li>
                <Link to="/privacy-policy" className="hover:text-primary transition-colors">
                  {pickLang(language, 'سياسة الخصوصية', 'Privacy Policy', 'Gizlilik Politikası')}
                </Link>
              </li>
              <li>
                <Link to="/terms-conditions" className="hover:text-primary transition-colors">
                  {pickLang(language, 'الشروط والأحكام', 'Terms & Conditions', 'Kullanım Şartları')}
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" className="hover:text-primary transition-colors">
                  {pickLang(language, 'سياسة ملفات الارتباط', 'Cookie Policy', 'Çerez Politikası')}
                </Link>
              </li>
            </ul>

            <div className="pt-2 flex flex-wrap gap-1.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => switchLanguage(lang.code)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    language === lang.code
                      ? 'bg-primary border-primary text-white'
                      : 'bg-bg border-border text-textSecondary hover:text-text'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-textSecondary">
          <p>
            © {new Date().getFullYear()} {brandName}.{' '}
            {pickLang(language, 'جميع الحقوق محفوظة.', 'All rights reserved.', 'Tüm hakları saklıdır.')}
          </p>
          <p>
            {pickLang(
              language,
              'تطوير وتصميم بمعايير هندسية حديثة',
              'Engineered & crafted with precision',
              'Modern mühendislik ve tasarım standartlarıyla geliştirildi'
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
