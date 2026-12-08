import React, { useState, useEffect } from 'react';
import { Language } from './types';
import { translate } from './i18n';
import { AuthProvider, useAuth } from './services/AuthContext';
import Home from './pages/Home';
import MealsList from './pages/MealsList';
import AddMeal from './pages/AddMeal';
import History from './pages/History';

const AppContent: React.FC = () => {
  const { user, loading, logout, signInWithGoogle } = useAuth();
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('we_eating_lang');
    return (saved as Language) || 'bg';
  });
  
  const [activeTab, setActiveTab] = useState('home');
  const [editingMealId, setEditingMealId] = useState<string | undefined>(undefined);

  const t = (key: string) => translate(key, lang);

  const toggleLang = () => {
    const newLang = lang === 'en' ? 'bg' : 'en';
    setLang(newLang);
    localStorage.setItem('we_eating_lang', newLang);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return <Home lang={lang} />;
      case 'meals':
        return <MealsList lang={lang} onEdit={(id) => {
          setEditingMealId(id);
          setActiveTab('addMeal');
        }} />;
      case 'addMeal':
        return <AddMeal 
          lang={lang} 
          editId={editingMealId}
          onSuccess={() => {
            setActiveTab('meals');
            setEditingMealId(undefined);
          }} 
          onCancel={() => {
            setActiveTab('meals');
            setEditingMealId(undefined);
          }}
        />;
      case 'history':
        return <History lang={lang} />;
      default:
        return <Home lang={lang} />;
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Loading state with beautiful spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-warm-200 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-warm-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl">🍴</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0 md:pt-20 max-w-lg mx-auto relative">
      {/* Decorative background elements */}
      <div className="deco-circle w-64 h-64 -top-32 -right-32 fixed opacity-50"></div>
      <div className="deco-circle w-48 h-48 top-1/3 -left-24 fixed opacity-30"></div>
      <div className="deco-circle w-32 h-32 bottom-32 -right-16 fixed opacity-40"></div>

      {/* Header */}
      <header className="glass fixed top-0 w-full max-w-lg z-20 px-5 h-18 flex items-center justify-between rounded-b-3xl shadow-lg">
        <div className="flex items-center space-x-2">
          <span className="text-3xl animate-bounce-soft">🍴</span>
          <h1 className="font-display text-xl font-bold gradient-text tracking-tight">
            {lang === 'bg' ? 'Какво ще ядем?' : 'What to eat?'}
          </h1>
        </div>
        <div className="flex items-center space-x-3">
          {user && (
            <button
              onClick={logout}
              className="relative group"
              title={t('logout')}
              aria-label={t('logout')}
            >
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="w-10 h-10 rounded-2xl border-2 border-warm-200 shadow-md" />
              ) : (
                <span className="block w-10 h-10 rounded-2xl bg-warm-500" />
              )}
              <div className="absolute inset-0 rounded-2xl transition-all flex items-center justify-center group-hover:bg-warm-600/70">
                <svg className={`w-5 h-5 text-white transition-all ${user.photoURL ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>
            </button>
          )}
          <button 
            onClick={toggleLang}
            className="glass-warm hover:bg-warm-100 text-warm-700 font-bold py-2 px-4 rounded-xl text-sm transition-all shadow-sm hover:shadow-md active:scale-95"
          >
            {lang === 'en' ? '🇧🇬 BG' : '🇬🇧 EN'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mt-20 px-4 py-6 w-full page-enter">
        {!user && (
          <aside className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl glass-warm px-4 py-3 text-sm text-warm-700">
            <p><strong>{t('guestmode')}</strong><br />{t('gueststorage')}</p>
            <button type="button" onClick={signInWithGoogle} className="bg-white rounded-xl px-3 py-2 font-semibold shadow-sm hover:bg-warm-100">
              {t('signinwithgoogle')}
            </button>
          </aside>
        )}
        {renderPage()}
      </main>

      {/* Navigation */}
      <nav className="glass fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-20 flex justify-around items-center h-16 px-2 rounded-3xl shadow-xl">
        <NavButton 
          active={activeTab === 'home'} 
          onClick={() => setActiveTab('home')}
          label={t('home')}
          icon={
            <svg className="w-6 h-6" fill={activeTab === 'home' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === 'home' ? 0 : 2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          }
        />
        <NavButton 
          active={activeTab === 'meals'} 
          onClick={() => setActiveTab('meals')}
          label={t('meals')}
          icon={
            <svg className="w-6 h-6" fill={activeTab === 'meals' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === 'meals' ? 0 : 2} d="M4 6h16M4 12h16M4 18h7" />
            </svg>
          }
        />
        <NavButton 
          active={activeTab === 'addMeal'} 
          onClick={() => setActiveTab('addMeal')}
          label={t('addMeal')}
          isCenter
          icon={
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all ${activeTab === 'addMeal' ? 'bg-warm-500 rotate-45' : 'btn-warm'}`}>
              <svg className={`w-6 h-6 text-white transition-transform ${activeTab === 'addMeal' ? '-rotate-45' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          }
        />
        <NavButton 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')}
          label={t('history')}
          icon={
            <svg className="w-6 h-6" fill={activeTab === 'history' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === 'history' ? 0 : 2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </nav>
    </div>
  );
};

const NavButton = ({ active, onClick, label, icon, isCenter }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode, isCenter?: boolean }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center space-y-1 transition-all ${isCenter ? 'relative -top-4' : 'flex-1 py-2'} ${active && !isCenter ? 'nav-active' : ''}`}
  >
    <div className={`transition-all ${active && !isCenter ? 'text-warm-500 scale-110' : 'text-gray-400'}`}>
      {icon}
    </div>
    {!isCenter && (
      <span className={`text-[10px] font-semibold uppercase tracking-wide transition-all ${active ? 'text-warm-500' : 'text-gray-400'}`}>
        {label}
      </span>
    )}
  </button>
);

const Workspace: React.FC = () => {
  const { user } = useAuth();
  return <AppContent key={user?.uid ?? 'guest-workspace'} />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Workspace />
    </AuthProvider>
  );
};

export default App;
