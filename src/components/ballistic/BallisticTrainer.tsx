import { useState, useEffect, useRef } from 'react';
import { Play, Square } from 'lucide-react';
import type { PatternInfo, TrainingState } from '../../lib/types';
import * as api from '../../lib/api';
import PatternVisualizer from './PatternVisualizer';

export default function BallisticTrainer() {
  const [patterns, setPatterns] = useState<PatternInfo[]>([]);
  const [selectedGame, setSelectedGame] = useState('');
  const [selectedWeapon, setSelectedWeapon] = useState('');
  const [loadedPattern, setLoadedPattern] = useState<PatternInfo | null>(null);
  const [training, setTraining] = useState<TrainingState>({ active: false, elapsed_ms: 0, phase: 'idle' });
  const [error, setError] = useState<string | null>(null);
  const pollInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    api.listPatterns().then(setPatterns).catch(e => setError(e?.toString() || 'Failed to load patterns'));
  }, []);

  useEffect(() => () => {
    if (pollInterval.current) clearInterval(pollInterval.current);
  }, []);

  const handleLoad = async () => {
    if (!selectedGame || !selectedWeapon) return;
    setError(null);
    try {
      const p = await api.loadPattern(selectedGame, selectedWeapon);
      setLoadedPattern(p);
    } catch (e: any) {
      setError(e?.toString() || 'Failed to load pattern');
    }
  };

  const handleStart = async () => {
    setError(null);
    try {
      await api.startTraining();
      setTraining({ active: true, pattern: loadedPattern ?? undefined, elapsed_ms: 0, phase: 'firing' });
      if (pollInterval.current) clearInterval(pollInterval.current);
      pollInterval.current = setInterval(async () => {
        try { setTraining(await api.getTrainingState()); } catch { /* ignore transient IPC errors */ }
      }, 50);
    } catch (e: any) {
      setError(e?.toString() || 'Failed to start training');
    }
  };

  const handleStop = async () => {
    setError(null);
    try {
      await api.stopTraining();
      if (pollInterval.current) clearInterval(pollInterval.current);
      pollInterval.current = null;
      setTraining(s => ({ ...s, active: false, phase: 'idle' }));
    } catch (e: any) {
      setError(e?.toString() || 'Failed to stop training');
    }
  };

  const games = [...new Set(patterns.map(p => p.game))];

  return (
    <div className="flex flex-col h-full p-5 gap-4 overflow-auto">
      <h2 className="text-lg font-bold text-surface-200">Recoil Pattern Training</h2>
      <p className="text-sm text-surface-400">
        Learn weapon recoil patterns. This is a training tool - no game memory is read or modified.
      </p>

      <div className="flex gap-6 flex-wrap">
        <div className="bg-surface-900 rounded-xl border border-surface-700 p-4 space-y-3 w-64">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-surface-400">Game</label>
            <select value={selectedGame} onChange={e => { setSelectedGame(e.target.value); setSelectedWeapon(''); }}>
              <option value="">Select...</option>
              {games.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-surface-400">Weapon</label>
            <select value={selectedWeapon} onChange={e => setSelectedWeapon(e.target.value)}>
              <option value="">Select...</option>
              {patterns.filter(p => p.game === selectedGame).map(p => (
                <option key={p.weapon} value={p.weapon}>{p.weapon}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleLoad}
            disabled={!selectedGame || !selectedWeapon}
            className="w-full py-2 bg-surface-700 hover:bg-surface-600 text-surface-200 rounded-lg text-sm transition-colors disabled:opacity-40"
          >
            Load Pattern
          </button>
          {loadedPattern && (
            <div className="flex gap-2">
              <button
                onClick={handleStart}
                disabled={training.active}
                className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm transition-colors disabled:opacity-40"
              >
                <Play size={14} /> Start
              </button>
              <button
                onClick={handleStop}
                disabled={!training.active}
                className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm transition-colors disabled:opacity-40"
              >
                <Square size={14} /> Stop
              </button>
            </div>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}

          {loadedPattern && (
            <div className="text-xs text-surface-400 space-y-1 pt-2 border-t border-surface-700">
              <p>Fire rate: {loadedPattern.fire_rate_ms}ms</p>
              <p>Duration: {(loadedPattern.total_duration_ms / 1000).toFixed(1)}s</p>
              {training.active && <p className="text-green-400">Active - {training.elapsed_ms.toFixed(0)}ms</p>}
            </div>
          )}
        </div>

        <PatternVisualizer
          pattern={loadedPattern ?? undefined}
          active={training.active}
          elapsedMs={training.elapsed_ms}
        />
      </div>
    </div>
  );
}
