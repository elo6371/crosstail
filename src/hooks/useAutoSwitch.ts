import { useEffect, useRef, useState } from 'react';
import type { AutoSwitchSettings, ForegroundProcessInfo } from '../lib/types';
import { findBindingForProcess, findProfileForBinding } from '../lib/auto-switch';
import * as api from '../lib/api';
import type { useCrosshair } from './useCrosshair';

export function useAutoSwitch(
  settings: AutoSwitchSettings,
  crosshair: ReturnType<typeof useCrosshair>
) {
  const [foreground, setForeground] = useState<ForegroundProcessInfo>({});
  const [lastMatchedGame, setLastMatchedGame] = useState<string>('');
  const lastAppliedProfileId = useRef<number | undefined>(undefined);
  const lastForegroundKey = useRef('');
  const inFlight = useRef(false);
  const overlayVisibleRef = useRef(crosshair.overlayStatus.visible);

  useEffect(() => {
    overlayVisibleRef.current = crosshair.overlayStatus.visible;
  }, [crosshair.overlayStatus.visible]);

  useEffect(() => {
    if (!settings.enabled) {
      setLastMatchedGame('');
      lastAppliedProfileId.current = undefined;
      return;
    }

    const tick = async () => {
      if (inFlight.current) return;
      inFlight.current = true;
      try {
        const info = await api.getForegroundProcess();
        const foregroundKey = `${info.process_name || ''}|${info.window_title || ''}`;
        if (foregroundKey !== lastForegroundKey.current) {
          lastForegroundKey.current = foregroundKey;
          setForeground(info);
        }

        const binding = findBindingForProcess(settings, info.process_name);
        const profile = findProfileForBinding(crosshair.profiles, binding);
        const matchedGame = binding?.game_name || '';
        setLastMatchedGame(current => current === matchedGame ? current : matchedGame);

        if (!binding || !profile?.id) {
          if (settings.hide_when_unmatched && overlayVisibleRef.current) {
            await crosshair.hideFromGame();
          }
          lastAppliedProfileId.current = undefined;
          return;
        }

        if (!binding.auto_apply || lastAppliedProfileId.current === profile.id) return;
        lastAppliedProfileId.current = profile.id;
        await crosshair.applyToGame(profile.config);
      } catch (error) {
        console.error('Failed to auto-switch crosshair:', error);
      } finally {
        inFlight.current = false;
      }
    };

    tick();
    const interval = window.setInterval(tick, 2000);
    return () => window.clearInterval(interval);
  }, [settings, crosshair.profiles, crosshair.applyToGame, crosshair.hideFromGame]);

  return { foreground, lastMatchedGame };
}
