import React, { useState, useEffect } from 'react';
import { translate } from '../i18n';
import { Language, HistoryEntry } from '../types';
import { getHistory, markAsCooked } from '../services/storage';
import { useAuth } from '../services/AuthContext';
import StorageError from './StorageError';

interface HistoryProps {
  lang: Language;
}

const History: React.FC<HistoryProps> = ({ lang }) => {
  const { user } = useAuth();
  const t = (key: string) => translate(key, lang);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [user]);

  const loadHistory = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setHistory(await getHistory(user?.uid));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsCooked = async (id: string) => {
    setSaveError(false);
    try {
      await markAsCooked(user?.uid, id);
      await loadHistory();
    } catch {
      setSaveError(true);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return lang === 'bg' ? 'Днес' : 'Today';
    } else if (diffDays === 1) {
      return lang === 'bg' ? 'Вчера' : 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} ${lang === 'bg' ? 'дни' : 'days'}`;
    } else {
      return date.toLocaleDateString(lang === 'bg' ? 'bg-BG' : 'en-US', {
        day: 'numeric',
        month: 'short'
      });
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString(lang === 'bg' ? 'bg-BG' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Group history by date
  const groupedHistory = history.reduce((groups, entry) => {
    const date = new Date(entry.dateTime).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(entry);
    return groups;
  }, {} as Record<string, HistoryEntry[]>);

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

  if (loadError) return <StorageError lang={lang} retry={loadHistory} />;

  return (
    <div className="space-y-6">
      {saveError && <StorageError lang={lang} />}
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-display text-3xl font-bold text-warm-800 flex items-center">
            <span className="mr-3">📅</span>
            {t('history')}
          </h2>
          <p className="text-warm-400 text-sm mt-1">
            {history.length} {lang === 'bg' ? 'записа' : 'entries'}
          </p>
        </div>
        
        {/* Stats */}
        <div className="flex space-x-3">
          <div className="glass-warm px-4 py-2 rounded-xl text-center">
            <div className="text-xl font-bold text-sage-600">{history.filter(h => h.cooked).length}</div>
            <div className="text-[10px] font-bold text-warm-400 uppercase">✅</div>
          </div>
          <div className="glass-warm px-4 py-2 rounded-xl text-center">
            <div className="text-xl font-bold text-warm-500">{history.filter(h => !h.cooked).length}</div>
            <div className="text-[10px] font-bold text-warm-400 uppercase">⏳</div>
          </div>
        </div>
      </div>

      {/* History list */}
      {history.length === 0 ? (
        <div className="text-center py-16 glass-warm rounded-3xl">
          <span className="text-5xl mb-4 block">📭</span>
          <p className="text-warm-400 font-semibold">{t('norecords')}</p>
          <p className="text-warm-300 text-sm mt-2">
            {lang === 'bg' ? 'Завърти рулетката за да започнеш!' : 'Spin the wheel to get started!'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedHistory).map(([date, entries], groupIdx) => (
            <div key={date} className="animate-slide-up" style={{ animationDelay: `${groupIdx * 0.1}s` }}>
              {/* Date header */}
              <div className="flex items-center space-x-3 mb-3">
                <span className="text-xs font-bold text-warm-500 uppercase tracking-widest">
                  {formatDate(entries[0].dateTime)}
                </span>
                <div className="h-px bg-warm-200 flex-1"></div>
              </div>

              {/* Entries for this date */}
              <div className="space-y-2">
                {entries.map((entry, idx) => (
                  <div 
                    key={entry.id}
                    className="glass-warm rounded-2xl p-4 card-hover flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-4">
                      {/* Status icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                        entry.cooked 
                          ? 'bg-gradient-to-br from-sage-400 to-sage-500 text-white' 
                          : 'bg-warm-100 text-warm-400'
                      }`}>
                        {entry.cooked ? '✓' : '?'}
                      </div>

                      {/* Meal info */}
                      <div>
                        <h4 className="font-semibold text-warm-800">{entry.mealName}</h4>
                        <div className="flex items-center space-x-2 text-xs text-warm-400">
                          <span>{entry.mealType === 'Lunch' ? '☀️' : '🌙'} {t(entry.mealType)}</span>
                          <span>•</span>
                          <span>{formatTime(entry.dateTime)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Mark as cooked button */}
                    {!entry.cooked && (
                      <button
                        onClick={() => handleMarkAsCooked(entry.id)}
                        className="px-4 py-2 bg-gradient-to-r from-sage-500 to-sage-600 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
                      >
                        {t('cooked')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
