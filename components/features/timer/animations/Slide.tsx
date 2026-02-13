'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

type Direction = 'top' | 'bottom' | 'left' | 'right';

interface SlideDigitProps {
  char: string;
  isRunning: boolean;
  intensity: number;
  speed: number;
}

const directions: Direction[] = ['top', 'bottom', 'left', 'right'];

function getRandomDirection(): Direction {
  return directions[Math.floor(Math.random() * directions.length)];
}

const getSlideVariants = (direction: Direction, intensity: number) => ({
  enter: {
    x: direction === 'left' ? -100 * intensity : direction === 'right' ? 100 * intensity : 0,
    y: direction === 'top' ? -100 * intensity : direction === 'bottom' ? 100 * intensity : 0,
    opacity: 0,
  },
  center: {
    x: 0,
    y: 0,
    opacity: 1,
  },
  exit: {
    x: direction === 'left' ? 100 * intensity : direction === 'right' ? -100 * intensity : 0,
    y: direction === 'top' ? 100 * intensity : direction === 'bottom' ? -100 * intensity : 0,
    opacity: 0,
  },
});

export function SlideDigit({ char, isRunning, intensity, speed }: SlideDigitProps) {
  const [currentChar, setCurrentChar] = useState(char);
  const [direction, setDirection] = useState<Direction>('top');
  const prevCharRef = useRef(char);
  const keyRef = useRef(0);

  useEffect(() => {
    if (char !== prevCharRef.current) {
      if (isRunning) {
        setDirection(getRandomDirection());
      }
      keyRef.current += 1;
      setCurrentChar(char);
    }
    prevCharRef.current = char;
  }, [char, isRunning]);

  const variants = getSlideVariants(direction, Math.max(0.5, intensity));
  const duration = (0.3 / speed) * (2 - intensity);

  return (
    <span className="relative inline-block overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${currentChar}-${keyRef.current}`}
          className="inline-block"
          variants={variants}
          initial={isRunning ? 'enter' : false}
          animate="center"
          exit={isRunning ? 'exit' : undefined}
          transition={{
            duration,
            ease: [0.17, 0.67, 0.83, 0.67],
          }}
          style={{ willChange: 'transform, opacity' }}
        >
          {currentChar}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
