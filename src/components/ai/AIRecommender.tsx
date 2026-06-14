import { useEffect, useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { useAIRecommend } from '../../hooks/useAIRecommend';
import RecommendationCard from './RecommendationCard';
import { PLAYSTYLE_OPTIONS, PREFERENCE_OPTIONS, type CrosshairConfig } from '../../lib/types';

interface Props {
  applyToGame: (config: CrosshairConfig) => Promise<void>;
  t: (key: string) => string;
}

export default function AIRecommender({ applyToGame, t }: Props) {
  const { games, recommendations, loading, error, hasSearched, queryVersion, loadGames, getRecs, chatRec } = useAIRecommend();

  const [game, setGame] = useState('cs2');
  const [playstyle, setPlaystyle] = useState('precision');
  const [resolution, setResolution] = useState('1920x1080');
  const [prefs, setPrefs] = useState<string[]>([]);
  const [chatQuery, setChatQuery] = useState('');

  useEffect(() => { loadGames(); }, [loadGames]);

  const submitChat = () => {
    if (!chatQuery.trim()) return;
    chatRec(chatQuery.trim());
    setChatQuery('');
  };

  return (
    <div className="flex flex-col h-full p-5 gap-4 overflow-auto">
      <h2 className="text-lg font-bold text-surface-200">{t('aiTitle')}</h2>

      <div className="bg-surface-900 rounded-xl border border-surface-700 p-4 space-y-4 max-w-lg">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-surface-400">{t('game')}</label>
          <select value={game} onChange={e => setGame(e.target.value)}>
            {games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-surface-400">{t('playstyle')}</label>
          <select value={playstyle} onChange={e => setPlaystyle(e.target.value)}>
            {PLAYSTYLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs text-surface-400">{t('resolution')}</label>
          <input
            type="text" value={resolution} onChange={e => setResolution(e.target.value)}
            className="bg-surface-800 text-surface-100 border border-surface-600 rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {PREFERENCE_OPTIONS.map(o => (
            <label key={o.value} className={`text-xs px-3 py-1.5 rounded-full cursor-pointer transition-colors ${
              prefs.includes(o.value) ? 'bg-primary-600 text-white' : 'bg-surface-800 text-surface-400 hover:bg-surface-700'
            }`}>
              <input type="checkbox" className="hidden" checked={prefs.includes(o.value)}
                onChange={e => {
                  if (e.target.checked) setPrefs([...prefs, o.value]);
                  else setPrefs(prefs.filter(p => p !== o.value));
                }} />
              {o.label}
            </label>
          ))}
        </div>

        <button
          onClick={() => getRecs(game, playstyle, resolution, prefs)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
        >
          <Search size={14} />
          {loading ? t('searching') : t('getRecommendations')}
        </button>
      </div>

      <div className="bg-surface-900 rounded-xl border border-surface-700 p-4 max-w-lg">
        <h3 className="text-sm font-semibold text-surface-300 mb-2">{t('describeWant')}</h3>
        <div className="flex gap-2">
          <input
            type="text" value={chatQuery} onChange={e => setChatQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submitChat(); }}
            placeholder='e.g. "I want a cs2 crosshair for headshots"'
            className="flex-1 bg-surface-800 text-surface-100 border border-surface-600 rounded-lg px-3 py-2 text-sm"
          />
          <button
            onClick={submitChat}
            disabled={loading}
            className="px-3 py-2 bg-surface-700 hover:bg-surface-600 text-surface-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <MessageCircle size={16} />
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {loading && <p className="text-sm text-surface-400">{t('searching')}</p>}
      {!loading && hasSearched && recommendations.length === 0 && !error && (
        <p className="text-sm text-surface-500">{t('noRecommendations')}</p>
      )}

      {recommendations.length > 0 && (
        <div className="space-y-3" key={queryVersion}>
          <h3 className="text-sm font-semibold text-surface-300">{t('results')} ({recommendations.length})</h3>
          {recommendations.map((rec, i) => (
            <RecommendationCard key={`${queryVersion}-${i}-${rec.config.shape}`} rec={rec} onApply={c => applyToGame(c)} applyLabel={t('applyCrosshair')} />
          ))}
        </div>
      )}
    </div>
  );
}
