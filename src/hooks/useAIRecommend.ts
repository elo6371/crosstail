import { useState, useCallback } from 'react';
import type { GameInfo, Recommendation } from '../lib/types';
import * as api from '../lib/api';

export function useAIRecommend() {
  const [games, setGames] = useState<GameInfo[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [queryVersion, setQueryVersion] = useState(0);

  const loadGames = useCallback(async () => {
    try { setGames(await api.getGames()); } catch (e) { console.error(e); }
  }, []);

  const getRecs = useCallback(async (game: string, playstyle: string, resolution: string, preferences: string[]) => {
    setLoading(true); setError(null); setHasSearched(true); setRecommendations([]); setQueryVersion(v => v + 1);
    try {
      const recs = await api.getRecommendations(game, playstyle, resolution, preferences);
      setRecommendations(recs);
      return recs;
    } catch (e: any) {
      setError(e?.toString() || 'Failed to get recommendations');
      return [];
    } finally { setLoading(false); }
  }, []);

  const chatRec = useCallback(async (query: string) => {
    setLoading(true); setError(null); setHasSearched(true); setRecommendations([]); setQueryVersion(v => v + 1);
    try {
      const recs = await api.chatRecommend(query);
      setRecommendations(recs);
      return recs;
    } catch (e: any) {
      setError(e?.toString() || 'Failed to chat');
      return [];
    } finally { setLoading(false); }
  }, []);

  return { games, recommendations, loading, error, hasSearched, queryVersion, loadGames, getRecs, chatRec };
}
