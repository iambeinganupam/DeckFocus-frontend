'use client';

import React from 'react';
import { motion } from 'framer-motion';

export const AuthVisualSignup: React.FC = () => {
  return (
    <div className="relative w-full h-full min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden border-r border-slate-800/80">
      {/* Background Ambient Glows */}
      <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/90 to-indigo-950/30" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[500px] bg-indigo-600/15 blur-[160px] rounded-full pointer-events-none" />

      {/* Whole Picture Taking Full Left-Side Area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full h-full flex items-center justify-center p-3 sm:p-6 lg:p-8"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/auth-preview.png"
          alt="DeckFocus Project Review Workspace"
          className="w-full h-full max-h-[95vh] object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.95)]"
        />
      </motion.div>
    </div>
  );
};
