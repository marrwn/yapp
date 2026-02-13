'use client';

import { useCallback, useMemo } from 'react';
import { TimerDisplay, TimerControls } from '@/components/features/timer';
import { useTimer } from '@/hooks/useTimer';
import { useSettingsStore } from '@/store/settingsStore';
import { useNavigationStore } from '@/store/navigationStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import type { TimerPhase } from '@/types';
import { cn } from '@/lib/utils';

const PHASE_LABELS: Record<TimerPhase, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const PHASE_COLORS: Record<TimerPhase, string> = {
  focus: 'text-foreground',
  shortBreak: 'text-emerald-500',
  longBreak: 'text-blue-500',
};

export function TimerView() {
  const { timer: timerSettings, pomodoro, audio } = useSettingsStore();
  const activeView = useNavigationStore((state) => state.activeView);

  const handlePhaseComplete = useCallback((phase: TimerPhase) => {
    // Play alarm sound if enabled
    if (audio.alarmEnabled && audio.masterVolume > 0) {
      // Sound implementation would go here
      console.log(`Phase ${phase} completed!`);
    }
  }, [audio.alarmEnabled, audio.masterVolume]);

  const handleTick = useCallback(() => {
    // Tick sound if enabled
    if (audio.tickEnabled && audio.masterVolume > 0) {
      // Sound implementation would go here
    }
  }, [audio.tickEnabled, audio.masterVolume]);

  const {
    minutes,
    seconds,
    status,
    phase,
    completedSessions,
    progress,
    start,
    pause,
    resume,
    skip,
    reset,
  } = useTimer({
    focusDuration: pomodoro.focusDuration,
    shortBreakDuration: pomodoro.shortBreakDuration,
    longBreakDuration: pomodoro.longBreakDuration,
    sessionsUntilLongBreak: pomodoro.sessionsUntilLongBreak,
    onPhaseComplete: handlePhaseComplete,
    onTick: handleTick,
  });

  // Timer-specific keyboard shortcuts
  const shortcuts = useMemo(() => [
    {
      key: 'Space',
      action: () => {
        if (status === 'idle' || status === 'completed') {
          start();
        } else if (status === 'running') {
          pause();
        } else if (status === 'paused') {
          resume();
        }
      },
      when: () => activeView === 'timer',
    },
    { key: 's', action: skip, when: () => activeView === 'timer' },
    { key: 'r', action: reset, when: () => activeView === 'timer' },
  ], [status, start, pause, resume, skip, reset, activeView]);

  useKeyboardShortcuts(shortcuts);

  return (
    <div className="h-full flex flex-col items-center justify-center p-8">
      {/* Phase Indicator */}
      <div className="mb-8 text-center">
        <span
          className={cn(
            'text-sm font-medium uppercase tracking-wider',
            PHASE_COLORS[phase]
          )}
        >
          {PHASE_LABELS[phase]}
        </span>
        <div className="mt-2 text-xs text-muted-foreground">
          Session {completedSessions + 1} of {pomodoro.sessionsUntilLongBreak}
        </div>
      </div>

      {/* Timer Display */}
      <TimerDisplay
        minutes={minutes}
        seconds={seconds}
        isRunning={status === 'running'}
        animationPreset={timerSettings.animationPreset}
        animationSpeed={timerSettings.animationSpeed}
        animationIntensity={timerSettings.animationIntensity}
        fontFamily={timerSettings.fontFamily}
        fontWeight={timerSettings.fontWeight}
      />

      {/* Progress Bar */}
      <div className="w-full max-w-md mt-8">
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <TimerControls
        status={status}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onSkip={skip}
        onReset={reset}
      />

      {/* Keyboard Hints */}
      <div className="mt-12 text-center text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-4">
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Space</kbd>
            {' '}Start/Pause
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">S</kbd>
            {' '}Skip
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">R</kbd>
            {' '}Reset
          </span>
        </span>
      </div>
    </div>
  );
}
