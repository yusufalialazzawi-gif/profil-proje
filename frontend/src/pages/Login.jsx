import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { LanguageContext } from '../contexts/LanguageContext';
import { pickLang } from '../utils/i18n';

export default function Login() {
  const { login } = useContext(AuthContext);
  const { language } = useContext(LanguageContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await login(email, password);
      if (['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'SUPPORT'].includes(user.role)) {
        navigate('/admin');
      } else {
        navigate('/client');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          pickLang(
            language,
            'بيانات الدخول غير صحيحة.',
            'Invalid credentials.',
            'Geçersiz giriş bilgileri.'
          )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-text">
            {pickLang(language, 'تسجيل الدخول', 'Welcome Back', 'Tekrar Hoş Geldiniz')}
          </h1>
          <p className="text-xs text-textSecondary">
            {pickLang(
              language,
              'سجّل دخولك للوصول إلى لوحة العميل أو لوحة الإدارة',
              'Log in to access your Client Portal or Admin Dashboard',
              'Müşteri paneline veya yönetim ekranına erişmek için giriş yapın'
            )}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-textSecondary mb-1.5">
              {pickLang(language, 'البريد الإلكتروني', 'Email Address', 'E-posta Adresi')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-textSecondary absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sayif.dev"
                className="w-full bg-bg border border-border rounded-xl ps-10 pe-3 py-2.5 text-text focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="font-semibold text-textSecondary">
                {pickLang(language, 'كلمة المرور', 'Password', 'Şifre')}
              </label>
              <Link to="/forgot-password" className="text-primary hover:underline font-semibold text-xs">
                {pickLang(language, 'نسيت كلمة المرور؟', 'Forgot Password?', 'Şifremi Unuttum')}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-textSecondary absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg border border-border rounded-xl ps-10 pe-3 py-2.5 text-text focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] py-3 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm hover:opacity-95 transition-opacity shadow-md shadow-primary/20"
          >
            {loading
              ? pickLang(language, 'جاري الدخول...', 'Logging in...', 'Giriş yapılıyor...')
              : pickLang(language, 'دخول', 'Log In', 'Giriş Yap')}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-border text-xs text-textSecondary">
          {pickLang(language, 'ليس لديك حساب؟', "Don't have an account?", 'Hesabınız yok mu?')}{' '}
          <Link to="/register" className="text-primary font-bold hover:underline">
            {pickLang(language, 'إنشاء حساب عميل', 'Create Account', 'Kayıt Ol')}
          </Link>
        </div>
      </div>
    </div>
  );
}
