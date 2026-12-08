import React, { useState, useEffect } from 'react';
import { translate } from '../i18n';
import { Language, Meal } from '../types';
import { addMeal, updateMeal, getMeals } from '../services/storage';
import { useAuth } from '../services/AuthContext';
import StorageError from './StorageError';

interface AddMealProps {
  lang: Language;
  onSuccess: () => void;
  onCancel: () => void;
  editId?: string;
}

const AddMeal: React.FC<AddMealProps> = ({ lang, onSuccess, onCancel, editId }) => {
  const { user } = useAuth();
  const t = (key: string) => translate(key, lang);
  const [loading, setLoading] = useState(false);
  const [loadedEditId, setLoadedEditId] = useState<string>();
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const [formData, setFormData] = useState<Omit<Meal, 'id'>>({
    name: '',
    category: 'Medium',
    mealType: 'Both',
    cookingTime: 30,
    difficulty: 'Medium',
    priceLevel: 'Medium',
    proteinType: 'Mixed',
    cuisine: lang === 'bg' ? 'Българска' : 'Bulgarian',
    notes: '',
    isActive: true
  });

  useEffect(() => {
    if (editId) {
      loadMealForEdit();
    }
  }, [editId, user]);

  const loadMealForEdit = async () => {
    if (!editId) return;
    setLoadError(false);
    try {
      const meals = await getMeals(user?.uid);
      const meal = meals.find(m => m.id === editId);
      if (!meal) throw new Error('Meal not found');
      setFormData({
        name: meal.name,
        category: meal.category,
        mealType: meal.mealType,
        cookingTime: meal.cookingTime,
        difficulty: meal.difficulty,
        priceLevel: meal.priceLevel,
        proteinType: meal.proteinType,
        cuisine: meal.cuisine,
        notes: meal.notes || '',
        isActive: meal.isActive
      });
      setLoadedEditId(editId);
    } catch {
      setLoadError(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !formData.name.trim() || (editId && loadedEditId !== editId)) return;

    setLoading(true);
    setSaveError(false);
    try {
      if (editId) {
        await updateMeal(user?.uid, editId, formData);
      } else {
        await addMeal(user?.uid, formData);
      }
      onSuccess();
    } catch {
      setSaveError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-display text-3xl font-bold text-warm-800 flex items-center">
          <span className="mr-3">{editId ? '✏️' : '➕'}</span>
          {editId ? t('update') : (lang === 'bg' ? 'Ново ястие' : 'New Meal')}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {loadError && <StorageError lang={lang} retry={loadMealForEdit} />}
        {saveError && <StorageError lang={lang} />}
        {/* Name */}
        <div className="glass-warm rounded-2xl p-5">
          <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('name')}</label>
          <input 
            required
            type="text" 
            name="name"
            maxLength={200}
            value={formData.name}
            onChange={handleChange}
            autoComplete="off"
            placeholder={lang === 'bg' ? 'Име на ястието...' : 'Meal name...'}
            className="w-full p-4 rounded-xl bg-white/70 border-2 border-transparent focus:border-warm-300 outline-none transition-all font-semibold text-warm-800 placeholder-warm-300 input-warm"
          />
        </div>

        {/* Category & Meal Type */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-warm rounded-2xl p-5">
            <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('category')}</label>
            <div className="relative">
              <select 
                name="category" 
                value={formData.category} 
                onChange={handleChange} 
                className="w-full p-4 rounded-xl bg-white/70 border-2 border-transparent focus:border-warm-300 outline-none font-semibold text-warm-700 appearance-none cursor-pointer"
              >
                <option value="Healthy">🥗 {t('healthy')}</option>
                <option value="Medium">🍝 {t('medium')}</option>
                <option value="Junk">🍔 {t('junk')}</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-warm-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="glass-warm rounded-2xl p-5">
            <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('mealType')}</label>
            <div className="relative">
              <select 
                name="mealType" 
                value={formData.mealType} 
                onChange={handleChange} 
                className="w-full p-4 rounded-xl bg-white/70 border-2 border-transparent focus:border-warm-300 outline-none font-semibold text-warm-700 appearance-none cursor-pointer"
              >
                <option value="Both">🍽️ {t('both')}</option>
                <option value="Lunch">☀️ {t('lunch')}</option>
                <option value="Dinner">🌙 {t('dinner')}</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-warm-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Cooking Time & Difficulty */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-warm rounded-2xl p-5">
            <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('cookingTime')}</label>
            <div className="flex items-center space-x-3">
              <input 
                type="range"
                name="cookingTime"
                min="5"
                max="180"
                step="5"
                value={formData.cookingTime}
                onChange={handleChange}
                className="flex-1 h-2 bg-warm-200 rounded-full appearance-none cursor-pointer accent-warm-500"
              />
              <span className="w-16 text-center font-bold text-warm-700 bg-white/70 py-2 rounded-lg">
                {formData.cookingTime}m
              </span>
            </div>
          </div>

          <div className="glass-warm rounded-2xl p-5">
            <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('difficulty')}</label>
            <div className="flex space-x-2">
              {['Easy', 'Medium', 'Hard'].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, difficulty: d as any }))}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${
                    formData.difficulty === d
                      ? 'bg-warm-500 text-white shadow-md'
                      : 'bg-white/50 text-warm-400 hover:bg-warm-100'
                  }`}
                >
                  {d === 'Easy' ? '😊' : d === 'Medium' ? '🤔' : '😤'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Price & Protein */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-warm rounded-2xl p-5">
            <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('priceLevel')}</label>
            <div className="flex space-x-2">
              {['Cheap', 'Medium', 'Expensive'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, priceLevel: p as any }))}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${
                    formData.priceLevel === p
                      ? 'bg-warm-500 text-white shadow-md'
                      : 'bg-white/50 text-warm-400 hover:bg-warm-100'
                  }`}
                >
                  {p === 'Cheap' ? '💵' : p === 'Medium' ? '💵💵' : '💵💵💵'}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-warm rounded-2xl p-5">
            <label className="block text-xs font-bold text-warm-500 uppercase mb-2 tracking-widest">{t('proteinType')}</label>
            <div className="relative">
              <select 
                name="proteinType" 
                value={formData.proteinType} 
                onChange={handleChange}
                className="w-full p-4 rounded-xl bg-white/70 border-2 border-transparent focus:border-warm-300 outline-none font-semibold text-warm-700 appearance-none cursor-pointer text-sm"
              >
                <option value="Chicken">🐔 {t('chicken')}</option>
                <option value="Pork">🐷 {t('pork')}</option>
                <option value="Beef">🐄 {t('beef')}</option>
                <option value="Fish">🐟 {t('fish')}</option>
                <option value="Vegetarian">🥬 {t('vegetarian')}</option>
                <option value="Eggs">🥚 {t('eggs')}</option>
                <option value="Mixed">🍖 {t('mixed')}</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-warm-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex space-x-3 pt-4">
          <button 
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 glass text-warm-500 font-bold rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>{t('cancel')}</span>
          </button>
          <button 
            type="submit"
            disabled={loading || !formData.name.trim() || Boolean(editId && loadedEditId !== editId)}
            className="flex-[2] py-4 btn-warm text-white font-bold rounded-2xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>{editId ? t('update') : t('save')}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMeal;
