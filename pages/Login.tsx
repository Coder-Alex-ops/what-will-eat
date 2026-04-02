import React from 'react';
import { Language } from '../types';
import { translate } from '../i18n';
import { useAuth } from '../services/AuthContext';

interface LoginProps {
  lang: Language;
  onToggleLang: () => void;
}

const Login: React.FC<LoginProps> = ({ lang, onToggleLang }) => {
  const { signInWithGoogle } = useAuth();
  const t = (key: string) => translate(key, lang);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-warm-300/40 to-warm-500/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gradient-to-tr from-warm-200/50 to-cream-300/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-gradient-to-br from-sage-400/20 to-sage-500/10 rounded-full blur-2xl animate-pulse-slow"></div>
      </div>

      {/* Language toggle */}
      <button 
        onClick={onToggleLang}
        className="absolute top-6 right-6 glass-warm hover:bg-warm-100 text-warm-700 font-bold py-2 px-4 rounded-2xl text-sm transition-all shadow-sm hover:shadow-md active:scale-95 z-10"
      >
        {lang === 'en' ? '🇧🇬 BG' : '🇬🇧 EN'}
      </button>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-sm">
        {/* Logo & Title */}
        <div className="text-center mb-12 animate-slide-up">
          <div className="relative inline-block mb-6">
            <div className="text-8xl animate-bounce-soft filter drop-shadow-lg">🍴</div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-3 bg-warm-900/10 rounded-full blur-sm"></div>
          </div>
          
          <h1 className="font-display text-4xl font-bold gradient-text mb-3 tracking-tight leading-tight">
            {lang === 'bg' ? 'Какво ще ядем?' : 'What to eat?'}
          </h1>
          
          <p className="text-warm-600/80 font-medium text-lg">
            {t('loginsubtitle')}
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-warm rounded-3xl p-8 shadow-2xl animate-slide-up stagger-2">
          {/* Features list */}
          <div className="space-y-4 mb-8">
            <FeatureItem 
              icon="🎰" 
              text={lang === 'bg' ? 'Рулетка за избор на ястие' : 'Meal roulette spinner'} 
              delay="stagger-1"
            />
            <FeatureItem 
              icon="📝" 
              text={lang === 'bg' ? 'Твой личен списък с ястия' : 'Your personal meal list'} 
              delay="stagger-2"
            />
            <FeatureItem 
              icon="📊" 
              text={lang === 'bg' ? 'История на готвенето' : 'Cooking history tracking'} 
              delay="stagger-3"
            />
          </div>

          {/* Google Sign In Button */}
          <button
            onClick={signInWithGoogle}
            className="w-full group relative overflow-hidden bg-white hover:bg-gray-50 text-gray-700 font-bold py-4 px-6 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center space-x-3 border border-gray-100"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-warm-500/0 via-warm-500/5 to-warm-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span className="text-base">{t('signinwithgoogle')}</span>
          </button>
        </div>

        {/* Privacy note */}
        <p className="text-center text-warm-500/60 text-sm mt-8 animate-slide-up stagger-4 flex items-center justify-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>{t('loginprivacy')}</span>
        </p>
      </div>

      {/* Bottom decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-warm-100/50 to-transparent pointer-events-none"></div>
    </div>
  );
};

const FeatureItem = ({ icon, text, delay }: { icon: string; text: string; delay: string }) => (
  <div className={`flex items-center space-x-4 animate-slide-up ${delay}`}>
    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-warm-100 to-warm-200 flex items-center justify-center text-xl shadow-sm">
      {icon}
    </div>
    <span className="text-warm-800 font-medium">{text}</span>
  </div>
);

export default Login;
