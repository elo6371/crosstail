import { useState, useCallback, useEffect } from 'react';
import type { CrosshairConfig, Profile, OverlayStatus } from '../lib/types';
import { DEFAULT_CONFIG } from '../lib/types';
import * as api from '../lib/api';

export function useCrosshair() {
  const [config, setConfig] = useState<CrosshairConfig>(DEFAULT_CONFIG);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [overlayStatus, setOverlayStatus] = useState<OverlayStatus>({ visible: false, on_primary: true });
  const [activeProfileId, setActiveProfileId] = useState<number | undefined>();

  const refreshProfiles = useCallback(async () => {
    try { setProfiles(await api.listProfiles()); } catch (e) { console.error('Failed to list profiles:', e); }
  }, []);

  const refreshStatus = useCallback(async () => {
    try { setOverlayStatus(await api.getOverlayStatus()); } catch (e) { console.error('Failed to get status:', e); }
  }, []);

  useEffect(() => { refreshProfiles(); refreshStatus(); }, [refreshProfiles, refreshStatus]);

  const applyToGame = useCallback(async (cfg: CrosshairConfig) => {
    try {
      await api.updateCrosshair(cfg);
      await api.showOverlay();
      setConfig(cfg);
      await refreshStatus();
    } catch (e) { console.error('Failed to apply:', e); }
  }, [refreshStatus]);

  const toggleOverlay = useCallback(async () => {
    try {
      if (overlayStatus.visible) { await api.hideOverlay(); }
      else { await api.showOverlay(); }
      await refreshStatus();
    } catch (e) { console.error('Failed to toggle:', e); }
  }, [overlayStatus.visible, refreshStatus]);

  const hideFromGame = useCallback(async () => {
    try {
      await api.hideOverlay();
      await refreshStatus();
    } catch (e) { console.error('Failed to hide overlay:', e); }
  }, [refreshStatus]);

  const saveCurrentAsProfile = useCallback(async (name: string, game?: string) => {
    try {
      const saved = await api.saveProfile({ name, game, config });
      setActiveProfileId(saved.id);
      await refreshProfiles();
      return saved;
    } catch (e) { console.error('Failed to save profile:', e); throw e; }
  }, [config, refreshProfiles]);

  const loadProfileById = useCallback(async (id: number) => {
    try {
      const p = await api.loadProfile(id);
      setConfig(p.config);
      setActiveProfileId(p.id);
      return p;
    } catch (e) { console.error('Failed to load profile:', e); return null; }
  }, []);

  const deleteProfileById = useCallback(async (id: number) => {
    try {
      await api.deleteProfile(id);
      if (activeProfileId === id) setActiveProfileId(undefined);
      await refreshProfiles();
    } catch (e) { console.error('Failed to delete profile:', e); throw e; }
  }, [activeProfileId, refreshProfiles]);

  return {
    config, setConfig, profiles, overlayStatus, activeProfileId,
    applyToGame, toggleOverlay, saveCurrentAsProfile, loadProfileById,
    deleteProfileById, hideFromGame, refreshProfiles, refreshStatus,
  };
}
