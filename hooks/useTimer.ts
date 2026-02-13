'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { TimerPhase, TimerStatus } from '@/types';
import { minutesToSeconds } from '@/utils/time';

interface UseTimerOptions {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
  onTick?: () => void;
  onPhaseComplete?: (phase: TimerPhase) => void;
}

interface UseTimerReturn {
  minutes: number;
  seconds: number;
  status: TimerStatus;
  phase: TimerPhase;
  completedSessions: number;
  progress: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  reset: () => void;
}

export function useTimer(options: UseTimerOptions): UseTimerReturn {
  const {
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    sessionsUntilLongBreak,
    onTick,
    onPhaseComplete,
  } = options;

  const [status, setStatus] = useState<TimerStatus>('idle');
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [remainingSeconds, setRemainingSeconds] = useState(minutesToSeconds(focusDuration));
  const [completedSessions, setCompletedSessions] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const expectedTimeRef = useRef<number>(0);

  // Calculate initial duration based on phase
  const getInitialDuration = useCallback(
    (p: TimerPhase) => {
      switch (p) {
        case 'focus':
          return minutesToSeconds(focusDuration);
        case 'shortBreak':
          return minutesToSeconds(shortBreakDuration);
        case 'longBreak':
          return minutesToSeconds(longBreakDuration);
      }
    },
    [focusDuration, shortBreakDuration, longBreakDuration]
  );

  // Calculate progress (0-1)
  const progress = 1 - remainingSeconds / getInitialDuration(phase);

  // Clear interval helper
  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Advance to next phase
  const advancePhase = useCallback(() => {
    let nextPhase: TimerPhase;
    let nextSessions = completedSessions;

    if (phase === 'focus') {
      nextSessions = completedSessions + 1;
      setCompletedSessions(nextSessions);

      if (nextSessions % sessionsUntilLongBreak === 0) {
        nextPhase = 'longBreak';
      } else {
        nextPhase = 'shortBreak';
      }
    } else {
      nextPhase = 'focus';
    }

    setPhase(nextPhase);
    setRemainingSeconds(getInitialDuration(nextPhase));
    setStatus('idle');

    onPhaseComplete?.(phase);
  }, [phase, completedSessions, sessionsUntilLongBreak, getInitialDuration, onPhaseComplete]);

  // Tick function with drift compensation
  const tick = useCallback(() => {
    setRemainingSeconds((prev) => {
      if (prev <= 1) {
        clearTimer();
        // Use setTimeout to avoid state update during render
        setTimeout(() => advancePhase(), 0);
        return 0;
      }
      onTick?.();
      return prev - 1;
    });
  }, [clearTimer, advancePhase, onTick]);

  // Start timer
  const start = useCallback(() => {
    if (status === 'completed') {
      setRemainingSeconds(getInitialDuration(phase));
    }
    setStatus('running');
    expectedTimeRef.current = Date.now() + 1000;
    intervalRef.current = setInterval(tick, 1000);
  }, [status, phase, getInitialDuration, tick]);

  // Pause timer
  const pause = useCallback(() => {
    clearTimer();
    setStatus('paused');
  }, [clearTimer]);

  // Resume timer
  const resume = useCallback(() => {
    setStatus('running');
    expectedTimeRef.current = Date.now() + 1000;
    intervalRef.current = setInterval(tick, 1000);
  }, [tick]);

  // Skip to next phase
  const skip = useCallback(() => {
    clearTimer();
    advancePhase();
  }, [clearTimer, advancePhase]);

  // Reset current timer
  const reset = useCallback(() => {
    clearTimer();
    setRemainingSeconds(getInitialDuration(phase));
    setStatus('idle');
  }, [clearTimer, phase, getInitialDuration]);

  // Update remaining time when settings change
  useEffect(() => {
    if (status === 'idle') {
      setRemainingSeconds(getInitialDuration(phase));
    }
  }, [focusDuration, shortBreakDuration, longBreakDuration, status, phase, getInitialDuration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return {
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
  };
}
