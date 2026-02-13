'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, ThemeSettings, TimerSettings, AudioSettings, PomodoroSettings } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';

interface SettingsStore extends AppSettings {
  // Actions
  updateTheme: (theme: Partial<ThemeSettings>) => void;
  updateTimer: (timer: Partial<TimerSettings>) => void;
  updateAudio: (audio: Partial<AudioSettings>) => void;
  updatePomodoro: (pomodoro: Partial<PomodoroSettings>) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      updateTheme: (themeUpdates) =>
        set((state) => ({
          theme: { ...state.theme, ...themeUpdates },
        })),

      updateTimer: (timerUpdates) =>
        set((state) => ({
          timer: { ...state.timer, ...timerUpdates },
        })),

      updateAudio: (audioUpdates) =>
        set((state) => ({
          audio: { ...state.audio, ...audioUpdates },
        })),

      updatePomodoro: (pomodoroUpdates) =>
        set((state) => ({
          pomodoro: { ...state.pomodoro, ...pomodoroUpdates },
        })),

      resetToDefaults: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'yapp-settings',
    }
  )
);
