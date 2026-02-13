'use client';

import { create } from 'zustand';
import type { NavigationView } from '@/types';

interface NavigationStore {
  activeView: NavigationView;
  settingsOpen: boolean;
  setActiveView: (view: NavigationView) => void;
  setSettingsOpen: (open: boolean) => void;
  toggleSettings: () => void;
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  activeView: 'timer',
  settingsOpen: false,

  setActiveView: (view) => set({ activeView: view }),
  
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
}));
