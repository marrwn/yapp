// Theme and App Types
export type ThemeMode = 'light' | 'dark' | 'system';
export type UIDensity = 'compact' | 'comfy';
export type AnimationPreset = 'glitch' | 'slide' | 'elastic' | 'flip' | 'vapor' | 'none';
export type SoundPack = 'lofi' | 'mechanical' | 'silent';

export interface ThemeSettings {
  mode: ThemeMode;
  accentColor: string;
  backgroundColor: string;
  uiDensity: UIDensity;
}

export interface TimerSettings {
  fontFamily: string;
  fontWeight: number;
  animationPreset: AnimationPreset;
  animationSpeed: number;
  animationIntensity: number;
}

export interface AudioSettings {
  masterVolume: number;
  soundPack: SoundPack;
  tickEnabled: boolean;
  alarmEnabled: boolean;
}

export interface PomodoroSettings {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
}

export interface AppSettings {
  theme: ThemeSettings;
  timer: TimerSettings;
  audio: AudioSettings;
  pomodoro: PomodoroSettings;
}

// Timer State Types
export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerState {
  status: TimerStatus;
  phase: TimerPhase;
  remainingSeconds: number;
  completedSessions: number;
}

// Navigation Types
export type NavigationView = 'timer' | 'notes' | 'moodboard' | 'whiteboard';

// Default values
export const DEFAULT_SETTINGS: AppSettings = {
  theme: {
    mode: 'dark',
    accentColor: '#6366F1',
    backgroundColor: '#0F0F0F',
    uiDensity: 'comfy',
  },
  timer: {
    fontFamily: 'Space Grotesk',
    fontWeight: 700,
    animationPreset: 'glitch',
    animationSpeed: 1.0,
    animationIntensity: 0.5,
  },
  audio: {
    masterVolume: 0.7,
    soundPack: 'lofi',
    tickEnabled: false,
    alarmEnabled: true,
  },
  pomodoro: {
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    sessionsUntilLongBreak: 4,
  },
};
