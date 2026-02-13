'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';

interface NoneDigitProps {
  char: string;
  isRunning: boolean;
}

export function NoneDigit({ char, isRunning }: NoneDigitProps) {
  const [currentChar, setCurrentChar] = useState(char);
  const keyRef = useRef(0);

  useEffect(() => {
    if (char !== currentChar) {
      keyRef.current += 1;
      setCurrentChar(char);
    }
  }, [char, currentChar]);

  return (
    <span className="relative inline-block">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${currentChar}-${keyRef.current}`}
          className="inline-block"
          initial={{ opacity: isRunning ? 0 : 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {currentChar}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
