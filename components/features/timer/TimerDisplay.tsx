'use client';

import { memo } from 'react';
import type { AnimationPreset } from '@/types';
import { GlitchDigit, SlideDigit, NoneDigit } from './animations';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface TimerDisplayProps {
  minutes: number;
  seconds: number;
  isRunning: boolean;
  animationPreset: AnimationPreset;
  animationSpeed: number;
  animationIntensity: number;
  fontFamily: string;
  fontWeight: number;
}

function TimerDisplayComponent({
  minutes,
  seconds,
  isRunning,
  animationPreset,
  animationSpeed,
  animationIntensity,
  fontFamily,
  fontWeight,
}: TimerDisplayProps) {
  const prefersReducedMotion = useReducedMotion();

  // Force 'none' animation if user prefers reduced motion
  const effectivePreset = prefersReducedMotion ? 'none' : animationPreset;
  const effectiveIntensity = prefersReducedMotion ? 0 : animationIntensity;

  // Format to ensure 2 digits
  const minuteStr = minutes.toString().padStart(2, '0');
  const secondStr = seconds.toString().padStart(2, '0');

  const DigitComponent = getDigitComponent(effectivePreset);

  const digitProps = {
    isRunning,
    intensity: effectiveIntensity,
    speed: animationSpeed,
  };

  return (
    <div
      className="timer-display select-none"
      style={{
        fontFamily: `'${fontFamily}', sans-serif`,
        fontWeight,
        fontSize: 'clamp(80px, 20vw, 300px)',
        lineHeight: 1,
        letterSpacing: '-0.02em',
      }}
    >
      <div className="flex items-center justify-center gap-2">
        {/* Minutes */}
        <span className="inline-flex">
          <DigitComponent char={minuteStr[0]} {...digitProps} />
          <DigitComponent char={minuteStr[1]} {...digitProps} />
        </span>

        {/* Separator */}
        <span
          className="opacity-70"
          style={{
            animation: isRunning ? 'pulse 1s ease-in-out infinite' : 'none',
          }}
        >
          :
        </span>

        {/* Seconds */}
        <span className="inline-flex">
          <DigitComponent char={secondStr[0]} {...digitProps} />
          <DigitComponent char={secondStr[1]} {...digitProps} />
        </span>
      </div>
    </div>
  );
}

function getDigitComponent(preset: AnimationPreset) {
  switch (preset) {
    case 'glitch':
      return GlitchDigit;
    case 'slide':
      return SlideDigit;
    // Elastic, Flip, Vapor are P1/P2 - fall back to None for now
    case 'elastic':
    case 'flip':
    case 'vapor':
    case 'none':
    default:
      return NoneDigit;
  }
}

export const TimerDisplay = memo(TimerDisplayComponent);
