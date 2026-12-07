import React, { useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContext';

export function PrivacyPolicy() {
  const { language } = useContext(LanguageContext);
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-text">
      <h1 className="text-3xl font-extrabold">{language === 'tr' ? 'Gizlilik Politikası' : 'Privacy Policy'}</h1>
      <p className="text-xs text-textSecondary">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose dark:prose-invert text-xs leading-relaxed space-y-4 text-textSecondary">
        <p>This Privacy Policy describes how Sayif Portfolio collects, uses, and discloses your information when you use our service.</p>
        <h3 className="text-sm font-bold text-text">1. Information Collection</h3>
        <p>We collect information you provide directly to us when creating a client account, submitting a service request, booking an appointment, or contacting us.</p>
        <h3 className="text-sm font-bold text-text">2. Analytics & Security Logs</h3>
        <p>We log privacy-conscious visitor metrics and security audit logs to protect our services and improve application performance.</p>
      </div>
    </div>
  );
}

export function TermsConditions() {
  const { language } = useContext(LanguageContext);
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-text">
      <h1 className="text-3xl font-extrabold">{language === 'tr' ? 'Kullanım Şartları' : 'Terms & Conditions'}</h1>
      <p className="text-xs text-textSecondary">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose dark:prose-invert text-xs leading-relaxed space-y-4 text-textSecondary">
        <p>Welcome to Sayif Portfolio. By accessing or using this website, you agree to be bound by these terms.</p>
        <h3 className="text-sm font-bold text-text">1. Services & Deliverables</h3>
        <p>All full-stack software development, video editing without music, and presentation slide services are delivered according to agreed project timelines.</p>
        <h3 className="text-sm font-bold text-text">2. Intellectual Property</h3>
        <p>All portfolio assets, source code, and design media remain protected under copyright law.</p>
      </div>
    </div>
  );
}

export function CookiePolicy() {
  const { language } = useContext(LanguageContext);
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-text">
      <h1 className="text-3xl font-extrabold">{language === 'tr' ? 'Çerez Politikası' : 'Cookie Policy'}</h1>
      <p className="text-xs text-textSecondary">Last updated: {new Date().toLocaleDateString()}</p>
      <div className="prose dark:prose-invert text-xs leading-relaxed space-y-4 text-textSecondary">
        <p>This Cookie Policy explains how cookies and session storage are used on this platform.</p>
        <h3 className="text-sm font-bold text-text">1. Essential Cookies</h3>
        <p>We use essential authentication cookies and session state to keep you securely logged into your Client or Admin dashboard.</p>
      </div>
    </div>
  );
}
