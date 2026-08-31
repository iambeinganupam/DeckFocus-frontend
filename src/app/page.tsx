'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TextScatter } from '@/components/TextScatter';
import { CinematicLoader } from '@/components/CinematicLoader';
import { AnimatePresence } from 'framer-motion';

export default function StartingPage() {
  const router = useRouter();
  const [isEntering, setIsEntering] = useState(false);

  const handleEnterPlatform = () => {
    setIsEntering(true);
  };

  const handleLoaderComplete = () => {
    router.push('/home');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white relative">
      {/* Starting Screen: Interactive Text Scatter Physics */}
      <TextScatter
        title="DeckFocus"
        subtitle="Last Moment Chaos !! solved"
        onEnterPlatform={handleEnterPlatform}
      />

      {/* Cinematic Count-Up Loader with Rotating Hook Words */}
      <AnimatePresence>
        {isEntering && (
          <CinematicLoader
            onComplete={handleLoaderComplete}
            durationMs={2800}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
