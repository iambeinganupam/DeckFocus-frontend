'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, CheckCircle2 } from 'lucide-react';

interface CinematicLoaderProps {
  onComplete: () => void;
  durationMs?: number;
}

export const CinematicLoader: React.FC<CinematicLoaderProps> = ({
  onComplete,
  durationMs = 2800,
}) => {
  const [progress, setProgress] = useState(0);
  const [hookIndex, setHookIndex] = useState(0);

  const hookWords = [
    'Deconstructing Pitch Decks...',
    'Analyzing Presentation Flow & Impact...',
    'Synthesizing Industry Review Standards...',
    'Unlocking Investor-Grade Clarity...',
    'Welcome to DeckFocus.',
  ];

  useEffect(() => {
    const startTime = performance.now();

    const updateLoader = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const rawProgress = Math.min(elapsed / durationMs, 1);

      // Ease-out cubic curve for natural acceleration & smooth finish
      const easedProgress = Math.round(
        (1 - Math.pow(1 - rawProgress, 3)) * 100
      );
      setProgress(easedProgress);

      // Cycle hook words based on progress threshold
      const nextIndex = Math.min(
        Math.floor(rawProgress * hookWords.length),
        hookWords.length - 1
      );
      setHookIndex(nextIndex);

      if (rawProgress < 1) {
        requestAnimationFrame(updateLoader);
      } else {
        setTimeout(() => {
          onComplete();
        }, 400);
      }
    };

    const animId = requestAnimationFrame(updateLoader);
    return () => cancelAnimationFrame(animId);
  }, [durationMs, onComplete, hookWords.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 px-4 overflow-hidden select-none"
    >
      {/* Background Ambient Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[300px] h-[250px] bg-violet-600/25 blur-[120px] rounded-full pointer-events-none" />

      {/* Subtle Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e1b4b15_1px,transparent_1px),linear-gradient(to_bottom,#1e1b4b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-lg w-full">
        {/* Brand Logo with Pulsing Halo */}
        <div className="relative mb-8">
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-3 bg-indigo-500/30 rounded-2xl blur-lg"
          />
          <div className="relative px-5 py-2.5 rounded-2xl bg-white flex items-center justify-center shadow-2xl shadow-indigo-500/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="DeckFocus Logo"
              className="h-12 w-auto object-contain"
            />
          </div>
        </div>

        {/* Dynamic Percentage Counter */}
        <div className="flex items-baseline justify-center gap-1 mb-6">
          <motion.span
            key={progress}
            initial={{ opacity: 0.8, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl sm:text-7xl font-black tracking-tight text-white font-mono"
          >
            {progress}
          </motion.span>
          <span className="text-2xl sm:text-3xl font-bold text-indigo-400 font-mono">
            %
          </span>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full max-w-xs h-2 rounded-full bg-slate-900 border border-slate-800 p-0.5 mb-8 shadow-inner overflow-hidden">
          <motion.div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400 shadow-lg shadow-indigo-500/50 transition-all duration-75 ease-out"
          />
        </div>

        {/* Animated Hook Words */}
        <div className="h-12 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={hookIndex}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2 text-sm sm:text-base font-semibold text-slate-200"
            >
              <Zap className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{hookWords[hookIndex]}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Tag */}
        <div className="mt-8 text-xs font-mono uppercase tracking-widest text-slate-500">
          INITIALIZING PLATFORM EXPERIENCE
        </div>
      </div>
    </motion.div>
  );
};
