'use client';

import { Button } from '@/components/ui/button';
import type { TimerStatus } from '@/types';
import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react';

interface TimerControlsProps {
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onReset: () => void;
}

export function TimerControls({
  status,
  onStart,
  onPause,
  onResume,
  onSkip,
  onReset,
}: TimerControlsProps) {
  return (
    <div className="flex items-center justify-center gap-4 mt-8">
      {status === 'idle' && (
        <Button
          size="lg"
          onClick={onStart}
          className="min-w-[140px] h-14 text-lg gap-2"
        >
          <Play className="w-5 h-5" />
          Start
        </Button>
      )}

      {status === 'running' && (
        <>
          <Button
            size="lg"
            onClick={onPause}
            className="min-w-[140px] h-14 text-lg gap-2"
          >
            <Pause className="w-5 h-5" />
            Pause
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={onSkip}
            className="h-14 text-lg gap-2 bg-transparent"
          >
            <SkipForward className="w-5 h-5" />
            Skip
          </Button>
        </>
      )}

      {status === 'paused' && (
        <>
          <Button
            size="lg"
            onClick={onResume}
            className="min-w-[140px] h-14 text-lg gap-2"
          >
            <Play className="w-5 h-5" />
            Resume
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={onReset}
            className="h-14 text-lg gap-2 bg-transparent"
          >
            <RotateCcw className="w-5 h-5" />
            Reset
          </Button>
        </>
      )}

      {status === 'completed' && (
        <Button
          size="lg"
          onClick={onStart}
          className="min-w-[140px] h-14 text-lg gap-2"
        >
          <Play className="w-5 h-5" />
          Start Next
        </Button>
      )}
    </div>
  );
}
