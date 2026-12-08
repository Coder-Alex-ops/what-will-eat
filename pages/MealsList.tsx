import React, { useState, useEffect } from 'react';
import { translate } from '../i18n';
import { Language, Meal } from '../types';
import { getMeals, deleteMeal, updateMeal } from '../services/storage';
import { useAuth } from '../services/AuthContext';
import StorageError from './StorageError';

interface MealsListProps {
  lang: Language;
  onEdit: (mealId: string) => void;
}

const MealsList: React.FC<MealsListProps> = ({ lang, onEdit }) => {
  const { user } = useAuth();
  const t = (key: string) => translate(key, lang);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    loadMeals();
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

  const handleDelete = async (id: string) => {
    if (!confirm(t('confirmdelete'))) return;
    setSaveError(false);
    try {
      await deleteMeal(user?.uid, id);
      await loadMeals();
    } catch {
      setSaveError(true);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    setSaveError(false);
    try {
      await updateMeal(user?.uid, id, { isActive: !current });
      await loadMeals();
    } catch {
      setSaveError(true);
    }
  };

  const filteredMeals = meals.filter(m => {
    if (filter === 'active') return m.isActive;
    if (filter === 'inactive') return !m.isActive;
    return true;
  });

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
    <div className="space-y-6">
      {saveError && <StorageError lang={lang} />}
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-display text-3xl font-bold text-warm-800 flex items-center">
            <span className="mr-3">📋</span>
            {t('meals')}
          </h2>
          <p className="text-warm-400 text-sm mt-1">{meals.length} {lang === 'bg' ? 'ястия' : 'meals'}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex space-x-2">
        {[
          { key: 'all', label: lang === 'bg' ? 'Всички' : 'All' },
          { key: 'active', label: lang === 'bg' ? 'Активни' : 'Active' },
          { key: 'inactive', label: lang === 'bg' ? 'Скрити' : 'Hidden' }
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as any)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === f.key
                ? 'bg-warm-500 text-white shadow-md'
                : 'bg-white/50 text-warm-500 hover:bg-warm-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Meals list */}
      <div className="space-y-3">
        {filteredMeals.map((meal, idx) => (
          <div 
            key={meal.id} 
            className={`glass-warm rounded-2xl p-5 card-hover animate-slide-up ${!meal.isActive ? 'opacity-60' : ''}`}
            style={{ animationDelay: `${idx * 0.05}s` }}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1 mr-4">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="font-display font-bold text-warm-800 text-lg">{meal.name}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                    meal.category === 'Healthy' ? 'tag-healthy' :
                    meal.category === 'Medium' ? 'tag-medium' : 'tag-junk'
                  }`}>
                    {t(meal.category)}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600">
                    {t(meal.mealType)}
                  </span>
                  <span className="text-[10px] text-warm-400 font-semibold flex items-center">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {meal.cookingTime} {t('min')}
                  </span>
                </div>
              </div>
              
              {/* Toggle button */}
              <button 
                onClick={() => toggleActive(meal.id, meal.isActive)}
                className={`relative w-12 h-7 rounded-full transition-all ${
                  meal.isActive ? 'bg-sage-500' : 'bg-gray-300'
                }`}
              >
                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all ${
                  meal.isActive ? 'left-6' : 'left-1'
                }`}></div>
              </button>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-3 border-t border-warm-100">
              <button 
                onClick={() => onEdit(meal.id)}
                className="flex items-center space-x-1 text-xs font-bold text-warm-500 hover:text-warm-600 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>{t('edit')}</span>
              </button>
              <button 
                onClick={() => handleDelete(meal.id)}
                className="flex items-center space-x-1 text-xs font-bold text-red-400 hover:text-red-500 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>{t('delete')}</span>
              </button>
            </div>
          </div>
        ))}

        {filteredMeals.length === 0 && (
          <div className="text-center py-16 glass-warm rounded-3xl">
            <span className="text-5xl mb-4 block">🍽️</span>
            <p className="text-warm-400 font-semibold">{t('nomeals')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MealsList;
