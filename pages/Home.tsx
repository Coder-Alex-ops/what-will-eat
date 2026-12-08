import React, { useState, useEffect, useRef } from 'react';
import { translate } from '../i18n';
import { Language, Meal, Category } from '../types';
import { getMeals, addHistoryEntry, markAsCooked } from '../services/storage';
import { useAuth } from '../services/AuthContext';
import StorageError from './StorageError';

interface HomeProps {
  lang: Language;
}

const Home: React.FC<HomeProps> = ({ lang }) => {
  const { user } = useAuth();
  const t = (key: string) => translate(key, lang);
  const [mealType, setMealType] = useState<"Lunch" | "Dinner">('Lunch');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Meal | null>(null);
  const [alternatives, setAlternatives] = useState<Meal[]>([]);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [spinningMeals, setSpinningMeals] = useState<string[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);
  const spinTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    loadMeals();
    return () => clearInterval(spinTimer.current);
  }, [user]);

  const loadMeals = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setMeals(await getMeals(user?.uid));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSpin = () => {
    if (isSpinning || saving) return;
    setSaveError(false);
    setIsSpinning(true);
    setWinner(null);
    setAlternatives([]);
    setCurrentHistoryId(null);

    const filtered = meals.filter(m => 
      m.isActive && 
      (m.mealType === 'Both' || m.mealType === mealType) &&
      (category === 'All' || m.category === category)
    );

    if (filtered.length === 0) {
      setIsSpinning(false);
      return;
    }

    // Spinning animation - show random meals quickly
    const spinDuration = 2000;
    const interval = 100;
    let elapsed = 0;
    
    spinTimer.current = setInterval(() => {
      const randomMeals = [...filtered].sort(() => 0.5 - Math.random()).slice(0, 3).map(m => m.name);
      setSpinningMeals(randomMeals);
      elapsed += interval;
      
      if (elapsed >= spinDuration) {
        clearInterval(spinTimer.current);
        finishSpin(filtered);
      }
    }, interval);
  };

  const finishSpin = async (filtered: Meal[]) => {
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const selectedWinner = shuffled[0];
    const selectedAlts = shuffled.slice(1, 3);

    setSpinningMeals([]);
    setWinner(selectedWinner);
    setAlternatives(selectedAlts);
    setIsSpinning(false);

    setSaving(true);
    try {
      const entry = await addHistoryEntry(user?.uid, {
        mealId: selectedWinner.id,
        mealName: selectedWinner.name,
        mealType: mealType
      });
      setCurrentHistoryId(entry.id);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const handleCooked = async () => {
    if (!currentHistoryId || saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      await markAsCooked(user?.uid, currentHistoryId);
      setWinner(null);
      setAlternatives([]);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const filteredMealsCount = meals.filter(m => 
    m.isActive && 
    (m.mealType === 'Both' || m.mealType === mealType) &&
    (category === 'All' || m.category === category)
  ).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-warm-200 rounded-full"></div>
          <div className="w-12 h-12 border-4 border-warm-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
        </div>
      </div>
    );
  }

  if (loadError) return <StorageError lang={lang} retry={loadMeals} />;

  return (
    <div className="flex flex-col space-y-6">
      {saveError && <StorageError lang={lang} />}
      {/* Main Card */}
      <div className="glass-warm rounded-3xl p-6 shadow-xl card-hover">
        {/* Title */}
        <h2 className="font-display text-2xl font-bold text-warm-800 mb-6 flex items-center">
          <span className="mr-3">🎰</span>
          {t('whatsfor')} {t(mealType).toLowerCase()}?
        </h2>
        
        {/* Meal Type Toggle */}
        <div className="relative bg-cream-200/50 p-1.5 rounded-2xl mb-6">
          <div 
            className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-xl shadow-md transition-all duration-300 ease-out"
            style={{ left: mealType === 'Lunch' ? '6px' : 'calc(50% + 0px)' }}
          ></div>
          <div className="relative flex">
            <button 
              onClick={() => setMealType('Lunch')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all z-10 flex items-center justify-center space-x-2 ${mealType === 'Lunch' ? 'text-warm-600' : 'text-warm-400'}`}
            >
              <span>☀️</span>
              <span>{t('lunch')}</span>
            </button>
            <button 
              onClick={() => setMealType('Dinner')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all z-10 flex items-center justify-center space-x-2 ${mealType === 'Dinner' ? 'text-warm-600' : 'text-warm-400'}`}
            >
              <span>🌙</span>
              <span>{t('dinner')}</span>
            </button>
          </div>
        </div>

        {/* Category Selection */}
        <div className="mb-8">
          <label className="block text-xs font-bold text-warm-500 uppercase mb-3 tracking-widest">{t('choosecategory')}</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { key: 'All', emoji: '🍽️', color: 'from-gray-100 to-gray-200' },
              { key: 'Healthy', emoji: '🥗', color: 'from-green-100 to-green-200' },
              { key: 'Medium', emoji: '🍝', color: 'from-amber-100 to-amber-200' },
              { key: 'Junk', emoji: '🍔', color: 'from-red-100 to-red-200' }
            ].map((cat) => (
              <button 
                key={cat.key}
                onClick={() => setCategory(cat.key as any)}
                className={`py-3 px-2 text-xs font-bold rounded-2xl border-2 transition-all flex flex-col items-center space-y-1 ${
                  category === cat.key 
                    ? `bg-gradient-to-br ${cat.color} border-warm-300 shadow-md scale-105` 
                    : 'bg-white/50 border-transparent hover:border-warm-200'
                }`}
              >
                <span className="text-lg">{cat.emoji}</span>
                <span className={category === cat.key ? 'text-warm-700' : 'text-warm-400'}>{t(cat.key)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Spinning Animation */}
        {isSpinning && spinningMeals.length > 0 && (
          <div className="mb-6 p-4 bg-warm-100/50 rounded-2xl border-2 border-warm-200 border-dashed">
            <div className="text-center space-y-2">
              {spinningMeals.map((meal, idx) => (
                <div 
                  key={idx} 
                  className="text-warm-600 font-bold text-lg animate-pulse"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  {meal}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Spin Button */}
        <button 
          onClick={handleSpin}
          disabled={isSpinning || saving || filteredMealsCount === 0}
          className={`w-full py-5 rounded-2xl text-xl font-bold shadow-xl transition-all active:scale-[0.98] flex items-center justify-center space-x-3 ${
            isSpinning || saving || filteredMealsCount === 0
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
              : 'spin-btn text-white hover:shadow-2xl animate-glow'
          }`}
        >
          {isSpinning ? (
            <>
              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>{lang === 'bg' ? 'Избирам...' : 'Choosing...'}</span>
            </>
          ) : (
            <>
              <span className="text-2xl">🎲</span>
              <span>{t('spin').toUpperCase()}</span>
            </>
          )}
        </button>

        {filteredMealsCount === 0 && !isSpinning && (
          <p className="text-center text-warm-400 mt-4 text-sm">{t('nomeals')}</p>
        )}
      </div>

      {/* Winner Card */}
      {winner && (
        <div className="animate-scale-in">
          <div className="winner-card rounded-3xl p-6 shadow-2xl border-2 border-warm-200 relative overflow-hidden">
            {/* Confetti decoration */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
              <div className="absolute top-4 left-4 text-2xl animate-bounce-soft">🎉</div>
              <div className="absolute top-6 right-6 text-xl animate-bounce-soft" style={{ animationDelay: '0.2s' }}>✨</div>
              <div className="absolute bottom-20 left-8 text-lg animate-bounce-soft" style={{ animationDelay: '0.4s' }}>🎊</div>
            </div>

            <div className="relative z-10">
              {/* Winner badge */}
              <div className="flex justify-between items-start mb-4">
                <span className="inline-flex items-center space-x-1 bg-gradient-to-r from-warm-500 to-warm-600 text-white text-xs font-bold uppercase px-3 py-1.5 rounded-full shadow-lg">
                  <span>🏆</span>
                  <span>{t('winner')}</span>
                </span>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  winner.category === 'Healthy' ? 'tag-healthy' :
                  winner.category === 'Medium' ? 'tag-medium' : 'tag-junk'
                }`}>
                  {t(winner.category)}
                </span>
              </div>

              {/* Meal name */}
              <h3 className="font-display text-3xl font-bold text-warm-900 mb-2 leading-tight">{winner.name}</h3>
              
              {/* Details */}
              <div className="flex items-center space-x-4 text-warm-500 text-sm mb-6">
                <span className="flex items-center space-x-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{winner.cookingTime} {t('min')}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>👨‍🍳</span>
                  <span>{t(winner.difficulty)}</span>
                </span>
              </div>

              {/* Action buttons */}
              <div className="flex space-x-3">
                <button 
                  onClick={handleCooked}
                  disabled={saving || !currentHistoryId}
                  className="flex-[2] bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-600 hover:to-sage-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center space-x-2"
                >
                  <span>✅</span>
                  <span>{t('cooked')}</span>
                </button>
                <button 
                  onClick={handleSpin}
                  className="flex-1 glass border-2 border-warm-200 hover:border-warm-300 text-warm-600 font-bold py-4 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center"
                >
                  <span className="text-lg">🔄</span>
                </button>
              </div>
            </div>
          </div>

          {/* Alternatives */}
          {alternatives.length > 0 && (
            <div className="mt-4 animate-slide-up">
              <h4 className="text-xs font-bold text-warm-400 uppercase tracking-widest mb-3 flex items-center">
                <span className="mr-2">{t('alternatives')}</span>
                <div className="h-px bg-warm-200 flex-1"></div>
              </h4>
              <div className="space-y-2">
                {alternatives.map((alt, idx) => (
                  <div 
                    key={alt.id} 
                    className="glass p-4 rounded-2xl flex justify-between items-center card-hover"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    <span className="font-semibold text-warm-700">{alt.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${
                      alt.category === 'Healthy' ? 'tag-healthy' :
                      alt.category === 'Medium' ? 'tag-medium' : 'tag-junk'
                    }`}>
                      {t(alt.category)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
