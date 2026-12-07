import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, Github, Linkedin, Instagram, Mail, Heart } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function Footer() {
  const { language, switchLanguage, t } = useContext(LanguageContext);

  const socialLinks = [
    { name: 'WhatsApp', href: 'https://wa.me/1234567890', icon: MessageCircle },
    { name: 'Telegram', href: 'https://t.me/sayif_dev', icon: Send },
    { name: 'GitHub', href: 'https://github.com/sayif', icon: Github },
    { name: 'LinkedIn', href: 'https://linkedin.com/in/sayif', icon: Linkedin },
    { name: 'Instagram', href: 'https://instagram.com/sayif_dev', icon: Instagram },
    { name: 'Email', href: 'mailto:sayif@dev.com', icon: Mail },
  ];

  return (
    <footer className="bg-surface border-t border-border mt-20 pt-12 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-primary/20">
                S
              </div>
              <span className="font-extrabold text-xl text-text">Sayif</span>
            </Link>
            <p className="text-textSecondary text-sm max-w-md leading-relaxed">
              {language === 'tr'
                ? '2025 yılında yazılıma başlayan Full-Stack Geliştirici & Video Editörü. Yüksek kaliteli web çözümleri, müziksiz video kurguları ve okul sunumları sunmaktadır.'
                : 'Full-Stack Developer & Video Editor who started programming in 2025. Focused on delivering high-quality web applications, clean music-free video editing, and structured slides.'}
            </p>

            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2">
              {socialLinks.map((s) => {
                const IconComponent = s.icon;
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-lg bg-bg border border-border flex items-center justify-center text-textSecondary hover:text-primary hover:border-primary transition-all duration-200"
                    title={s.name}
                  >
                    <IconComponent className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-text text-sm uppercase tracking-wider">
              {language === 'tr' ? 'Hızlı Bağlantılar' : 'Quick Links'}
            </h4>
            <ul className="space-y-2 text-sm text-textSecondary">
              <li><Link to="/about" className="hover:text-primary transition-colors">{language === 'tr' ? 'Hakkımda' : 'About Me'}</Link></li>
              <li><Link to="/skills" className="hover:text-primary transition-colors">{language === 'tr' ? 'Yetenekler' : 'Skills'}</Link></li>
              <li><Link to="/services" className="hover:text-primary transition-colors">{language === 'tr' ? 'Hizmetler' : 'Services'}</Link></li>
              <li><Link to="/projects" className="hover:text-primary transition-colors">{language === 'tr' ? 'Projeler' : 'Projects'}</Link></li>
              <li><Link to="/videos" className="hover:text-primary transition-colors">{language === 'tr' ? 'Videolar' : 'Videos'}</Link></li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-text text-sm uppercase tracking-wider">
              {language === 'tr' ? 'Yasal' : 'Legal'}
            </h4>
            <ul className="space-y-2 text-sm text-textSecondary">
              <li><Link to="/privacy-policy" className="hover:text-primary transition-colors">{language === 'tr' ? 'Gizlilik Politikası' : 'Privacy Policy'}</Link></li>
              <li><Link to="/terms-conditions" className="hover:text-primary transition-colors">{language === 'tr' ? 'Kullanım Şartları' : 'Terms & Conditions'}</Link></li>
              <li><Link to="/cookie-policy" className="hover:text-primary transition-colors">{language === 'tr' ? 'Çerez Politikası' : 'Cookie Policy'}</Link></li>
            </ul>

            <div className="pt-2">
              <button
                onClick={() => switchLanguage(language === 'en' ? 'tr' : 'en')}
                className="text-xs text-primary font-semibold hover:underline"
              >
                {language === 'en' ? 'Türkçe Diline Geç' : 'Switch to English'}
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs text-textSecondary">
          <p>© {new Date().getFullYear()} Sayif. All rights reserved.</p>
          <p className="flex items-center space-x-1 mt-2 sm:mt-0">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-current" />
            <span>by Sayif (Started 2025)</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
