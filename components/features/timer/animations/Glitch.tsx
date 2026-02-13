'use client';

import { motion, useAnimationControls } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface GlitchDigitProps {
  char: string;
  isRunning: boolean;
  intensity: number;
  speed: number;
}

export function GlitchDigit({ char, isRunning, intensity, speed }: GlitchDigitProps) {
  const controls = useAnimationControls();
  const prevCharRef = useRef(char);

  useEffect(() => {
    if (isRunning && char !== prevCharRef.current) {
      // Trigger glitch burst on digit change
      const glitchDuration = 200 / speed;
      const offsetRange = 5 * intensity;

      controls.start({
        x: [0, -offsetRange, offsetRange, -offsetRange / 2, 0],
        y: [0, offsetRange / 2, -offsetRange / 2, offsetRange / 3, 0],
        transition: {
          duration: glitchDuration / 1000,
          ease: 'easeInOut',
        },
      });
    }
    prevCharRef.current = char;
  }, [char, isRunning, intensity, speed, controls]);

  // Random skew effect (10% chance per render while running)
  const shouldSkew = isRunning && Math.random() < 0.1;
  const skewAmount = shouldSkew ? (Math.random() - 0.5) * 4 * intensity : 0;

  return (
    <motion.span
      className="relative inline-block"
      animate={controls}
      data-char={char}
      style={{
        transform: `skewX(${skewAmount}deg)`,
        willChange: 'transform',
      }}
    >
      {/* Main character */}
      <span className="relative z-10">{char}</span>

      {/* Red channel (before pseudo-element simulation) */}
      {isRunning && intensity > 0 && (
        <motion.span
          className="absolute top-0 left-0 opacity-80"
          style={{
            color: '#ff0000',
            mixBlendMode: 'exclusion',
          }}
          animate={{
            x: [(intensity * -2), (intensity * 2), (intensity * -2)],
          }}
          transition={{
            duration: 0.2 / speed,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: 'reverse',
            ease: 'linear',
          }}
        >
          {char}
        </motion.span>
      )}

      {/* Cyan channel (after pseudo-element simulation) */}
      {isRunning && intensity > 0 && (
        <motion.span
          className="absolute top-0 left-0 opacity-80"
          style={{
            color: '#00ffff',
            mixBlendMode: 'exclusion',
          }}
          animate={{
            x: [(intensity * 2), (intensity * -2), (intensity * 2)],
          }}
          transition={{
            duration: 0.2 / speed,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: 'reverse',
            ease: 'linear',
          }}
        >
          {char}
        </motion.span>
      )}
    </motion.span>
  );
}
